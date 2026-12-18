const STORAGE_KEY = "bayarkita_state_v1";

const defaultState = {
  balance: 3500000,
  user: { name: "Willyam Gihon", nim: "231011403298" },
  transactions: [],
  paidSppCodes: [],
  paidBills: [],
  customSppBills: {}
};

let state = loadState();
let currentBillCategory = "pln";
let selectedProvider = "Telkomsel";
let topupMode = "pulsa";
let selectedTopupOffer = null;
let pendingPayment = null;
let selectedMethod = null;
let qrisTimerInterval = null;
let spendingChartInstance = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      customSppBills: {
        ...structuredClone(defaultState.customSppBills),
        ...(parsed.customSppBills || {})
      }
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getCombinedSppData() {
  const merged = {};
  const allNims = new Set([
    ...Object.keys(billData.spp || {}),
    ...Object.keys(state.customSppBills || {})
  ]);
  allNims.forEach((nim) => {
    merged[nim] = [
      ...(billData.spp?.[nim] || []),
      ...(state.customSppBills?.[nim] || [])
    ];
  });
  return merged;
}

function navigateTo(sectionId) {
  document.querySelectorAll(".page-section").forEach((s) => s.classList.add("hidden"));
  document.getElementById(`section-${sectionId}`).classList.remove("hidden");
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.nav === sectionId);
  });
  if (sectionId === "history") renderHistory();
  updateDashboard();
}

function updateDashboard() {
  document.getElementById("dashboardBalance").textContent = formatRupiah(state.balance);
  document.getElementById("dashboardUserName").textContent = state.user.name;
  document.getElementById("dashboardUserNim").textContent = `NIM: ${state.user.nim}`;
  const spent = state.transactions
    .filter((t) => t.category !== "TOPUP_SALDO")
    .reduce((sum, t) => sum + t.amount, 0);
  document.getElementById("statTotalTx").textContent = state.transactions.length;
  document.getElementById("statTotalSpent").textContent = formatRupiah(spent);
}

function openBillCategory(cat) {
  currentBillCategory = cat;
  navigateTo("bills");
  document.querySelectorAll("#billCategoryTabs .cat-tab").forEach((b) => {
    b.classList.toggle("active", b.dataset.cat === cat);
  });
  document.getElementById("billResultCard").innerHTML = `
    <i class="fa-solid fa-receipt text-3xl text-slate-300 dark:text-slate-600 mb-2" aria-hidden="true"></i>
    <p class="text-sm text-slate-500 dark:text-slate-400">Hasil pengecekan tagihan ${cat.toUpperCase()} akan tampil di sini.</p>`;
}

// Bills Form
document.getElementById("billCategoryTabs").addEventListener("click", (e) => {
  const btn = e.target.closest(".cat-tab");
  if (!btn) return;
  openBillCategory(btn.dataset.cat);
});

document.getElementById("fillSampleBillBtn").addEventListener("click", () => {
  const samples = {
    pln: "512345678901",
    pdam: "PDAM-8801",
    internet: "NET-202601",
    seminar: "SEM-2026A"
  };
  document.getElementById("billCustomerId").value = samples[currentBillCategory];
});

document.getElementById("billCheckForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const idInput = document.getElementById("billCustomerId").value.trim().toUpperCase();
  const errEl = document.getElementById("billIdError");
  const regex = currentBillCategory === "seminar" ? /^[A-Z0-9-]{6,16}$/ : /^[A-Z0-9-]{8,16}$/;

  if (!regex.test(idInput)) {
    errEl.textContent = "ID Pelanggan tidak valid (minimal 8 karakter, atau alfanumerik untuk Seminar).";
    errEl.classList.remove("hidden");
    return;
  }
  errEl.classList.add("hidden");

  const card = document.getElementById("billResultCard");
  card.innerHTML = `<div class="py-8 text-center"><div class="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div><p class="text-xs text-slate-500">Mengecek tagihan...</p></div>`;

  setTimeout(() => {
    const record = billData[currentBillCategory]?.[idInput];
    if (!record) {
      card.innerHTML = `<p class="text-sm text-rose-600 font-semibold">Tagihan untuk ID "${idInput}" tidak ditemukan.</p>`;
      return;
    }
    const isPaid = record.status === "paid" || state.paidBills.includes(`${currentBillCategory}:${idInput}`);
    const total = record.baseAmount + record.penalty;

    card.innerHTML = `
      <div class="text-left space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase text-teal-700 dark:text-teal-300">${currentBillCategory}</span>
          <span class="text-xs px-2 py-0.5 rounded-full font-semibold ${isPaid ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"}">
            ${isPaid ? "Lunas" : "Belum Lunas"}
          </span>
        </div>
        <h3 class="font-bold text-base">${record.name}</h3>
        <p class="text-xs text-slate-500">${record.address} • ${record.period}</p>
        <div class="border-t border-slate-100 dark:border-slate-800 pt-2 text-xs space-y-1">
          <div class="flex justify-between"><span>Tagihan Pokok</span><span>${formatRupiah(record.baseAmount)}</span></div>
          <div class="flex justify-between"><span>Denda</span><span>${formatRupiah(record.penalty)}</span></div>
          <div class="flex justify-between font-bold text-sm pt-1"><span>Total</span><span class="text-teal-700 dark:text-teal-300">${formatRupiah(total)}</span></div>
        </div>
        <button type="button" ${isPaid ? "disabled" : ""} onclick="startPayment({
          category: '${currentBillCategory.toUpperCase()}',
          refId: '${idInput}',
          title: '${record.name} (${record.period})',
          amount: ${total},
          billKey: '${currentBillCategory}:${idInput}'
        })" class="mt-3 w-full py-2.5 rounded-xl font-semibold text-sm ${isPaid ? "bg-slate-200 text-slate-500 cursor-not-allowed" : "bg-teal-600 hover:bg-teal-700 text-white"}">
          ${isPaid ? "Sudah Lunas" : "Lanjut Bayar"}
        </button>
      </div>
    `;
  }, 900);
});

// SPP / Kuliah
let activeSppNim = null;
document.getElementById("sppNimForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const nim = document.getElementById("sppNimInput").value.trim();
  const errEl = document.getElementById("sppNimError");
  if (!/^\d{12}$/.test(nim)) {
    errEl.textContent = "Format NIM harus tepat 12 digit angka.";
    errEl.classList.remove("hidden");
    return;
  }
  errEl.classList.add("hidden");
  const sppMap = getCombinedSppData();
  const list = sppMap[nim];
  const container = document.getElementById("sppListContainer");
  if (!list) {
    container.innerHTML = `<p class="text-sm text-rose-600 text-center py-4">NIM ${nim} tidak terdaftar dalam simulasi.</p>`;
    return;
  }
  activeSppNim = nim;
  renderSppTable(nim, list);
});

function renderSppTable(nim, list) {
  const container = document.getElementById("sppListContainer");
  const rows = list.map((item) => {
    const paid = item.status === "paid" || state.paidSppCodes.includes(item.code);
    return `
      <tr class="border-b border-slate-100 dark:border-slate-800">
        <td class="py-3 px-2">${item.id}</td>
        <td class="py-3 px-2">
          <div class="font-medium">${item.desc}</div>
          <div class="text-xs text-slate-400 font-mono">Kode: ${item.code}</div>
        </td>
        <td class="py-3 px-2 font-semibold">${formatRupiah(item.amount)}</td>
        <td class="py-3 px-2">
          <span class="text-xs px-2 py-0.5 rounded-full font-semibold ${paid ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"}">
            ${paid ? "Lunas" : "Belum Lunas"}
          </span>
        </td>
        <td class="py-3 px-2 text-center">
          <input type="checkbox" class="spp-check w-4 h-4 accent-teal-600" data-code="${item.code}" data-amount="${item.amount}" data-desc="${item.desc}" ${paid ? "disabled" : ""} />
        </td>
      </tr>
    `;
  }).join("");

  container.innerHTML = `
    <div class="overflow-x-auto">
      <table class="w-full text-sm text-left">
        <thead class="text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-700">
          <tr>
            <th class="py-2 px-2">No</th>
            <th class="py-2 px-2">Deskripsi Tagihan</th>
            <th class="py-2 px-2">Jumlah</th>
            <th class="py-2 px-2">Status</th>
            <th class="py-2 px-2 text-center">Pilih</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div class="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
      <div>
        <span class="text-xs text-slate-500 block">Total Terpilih (NIM ${nim})</span>
        <span id="sppSelectedTotal" class="text-xl font-extrabold text-teal-700 dark:text-teal-300">Rp0</span>
      </div>
      <button type="button" id="paySelectedSppBtn" class="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm">
        Bayar Cicilan Terpilih
      </button>
    </div>
  `;

  container.querySelectorAll(".spp-check").forEach((cb) => {
    cb.addEventListener("change", updateSppTotal);
  });
  document.getElementById("paySelectedSppBtn").addEventListener("click", () => {
    const checked = [...container.querySelectorAll(".spp-check:checked")];
    if (!checked.length) {
      showToast("Pilih minimal satu cicilan yang belum lunas.", "error");
      return;
    }
    const total = checked.reduce((s, c) => s + Number(c.dataset.amount), 0);
    const codes = checked.map((c) => c.dataset.code);
    startPayment({
      category: "SPP",
      refId: nim,
      title: `Cicilan SPP (${checked.length} item)`,
      amount: total,
      sppCodes: codes
    });
  });
}

function updateSppTotal() {
  const checked = [...document.querySelectorAll(".spp-check:checked")];
  const total = checked.reduce((s, c) => s + Number(c.dataset.amount), 0);
  document.getElementById("sppSelectedTotal").textContent = formatRupiah(total);
}

document.getElementById("sppCodeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const code = document.getElementById("sppCodeInput").value.trim();
  const errEl = document.getElementById("sppCodeError");
  const resBox = document.getElementById("sppCodeResult");
  if (!code) {
    errEl.textContent = "Masukkan kode tagihan.";
    errEl.classList.remove("hidden");
    return;
  }
  errEl.classList.add("hidden");

  const sppMap = getCombinedSppData();
  for (const [nim, items] of Object.entries(sppMap)) {
    const found = items.find((i) => i.code === code);
    if (found) {
      const paid = found.status === "paid" || state.paidSppCodes.includes(found.code);
      resBox.classList.remove("hidden");
      resBox.innerHTML = `<strong>${found.code}</strong> | ${found.desc} | NIM ${nim} | <strong>${formatRupiah(found.amount)}</strong> | Status: <span class="font-bold">${paid ? "Lunas" : "Belum Lunas"}</span>`;
      return;
    }
  }
  resBox.classList.remove("hidden");
  resBox.innerHTML = `<span class="text-rose-700 font-semibold">Kode tagihan ${code} tidak ditemukan.</span>`;
});

document.getElementById("addSppForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const nim = document.getElementById("newSppNim").value.trim();
  const code = document.getElementById("newSppCode").value.trim();
  const desc = document.getElementById("newSppDesc").value.trim();
  const amount = Number(document.getElementById("newSppAmount").value);
  const errEl = document.getElementById("addSppError");

  if (!/^\d{12}$/.test(nim)) {
    errEl.textContent = "NIM harus tepat 12 digit angka.";
    errEl.classList.remove("hidden");
    return;
  }
  if (!code || !desc || !Number.isFinite(amount) || amount < 10000) {
    errEl.textContent = "Lengkapi kode tagihan, deskripsi, dan nominal minimal Rp10.000.";
    errEl.classList.remove("hidden");
    return;
  }
  errEl.classList.add("hidden");

  const sppMap = getCombinedSppData();
  const exists = Object.values(sppMap).some((items) => items.some((i) => i.code === code));
  if (exists) {
    errEl.textContent = `Kode tagihan ${code} sudah terdaftar.`;
    errEl.classList.remove("hidden");
    return;
  }

  if (!state.customSppBills[nim]) state.customSppBills[nim] = [];
  const nextId = (sppMap[nim]?.length || 0) + 1;
  state.customSppBills[nim].push({ id: nextId, code, desc, amount, status: "unpaid" });

  saveState();
  activeSppNim = nim;
  document.getElementById("sppNimInput").value = nim;
  renderSppTable(nim, getCombinedSppData()[nim]);
  e.target.reset();
  showToast(`Tagihan untuk NIM ${nim} berhasil ditambahkan.`, "success");
});

// Topup Pulsa & Data
function initTopup() {
  const grid = document.getElementById("providerGrid");
  grid.innerHTML = providers.map((p) => `
    <button type="button" data-provider="${p.id}" class="provider-card p-3 rounded-xl border text-center text-sm font-bold bg-white dark:bg-slate-900 ${p.id === selectedProvider ? "border-teal-600 ring-2 ring-teal-500/30" : "border-slate-200 dark:border-slate-800"}">
      <span class="${p.color}">${p.id}</span>
    </button>
  `).join("");

  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".provider-card");
    if (!card) return;
    selectedProvider = card.dataset.provider;
    document.querySelectorAll(".provider-card").forEach((c) => {
      c.classList.toggle("border-teal-600", c.dataset.provider === selectedProvider);
      c.classList.toggle("ring-2", c.dataset.provider === selectedProvider);
    });
    updateTopupPreview();
  });

  renderNominalOptions();
}

function renderNominalOptions() {
  const wrap = document.getElementById("nominalOptions");
  selectedTopupOffer = null;
  if (topupMode === "pulsa") {
    wrap.innerHTML = pulsaNominals.map((nom) => `
      <button type="button" data-price="${nom}" data-label="Pulsa ${formatRupiah(nom)}" class="offer-btn p-3 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-sm hover:border-teal-600">
        ${formatRupiah(nom)}
      </button>
    `).join("");
  } else {
    wrap.innerHTML = dataPackages.map((pkg) => `
      <button type="button" data-price="${pkg.price}" data-label="${pkg.label}" class="offer-btn p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-left hover:border-teal-600">
        <div class="font-bold text-xs">${pkg.label}</div>
        <div class="text-teal-700 dark:text-teal-300 font-extrabold text-sm mt-1">${formatRupiah(pkg.price)}</div>
      </button>
    `).join("");
  }

  wrap.querySelectorAll(".offer-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      wrap.querySelectorAll(".offer-btn").forEach((b) => b.classList.remove("border-teal-600", "bg-teal-50", "dark:bg-teal-950/40"));
      btn.classList.add("border-teal-600", "bg-teal-50", "dark:bg-teal-950/40");
      selectedTopupOffer = { price: Number(btn.dataset.price), label: btn.dataset.label };
      updateTopupPreview();
    });
  });
}

document.getElementById("modePulsaBtn").addEventListener("click", () => {
  topupMode = "pulsa";
  document.getElementById("modePulsaBtn").className = "px-4 py-2 rounded-xl text-sm font-semibold bg-teal-600 text-white";
  document.getElementById("modeDataBtn").className = "px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300";
  renderNominalOptions();
});
document.getElementById("modeDataBtn").addEventListener("click", () => {
  topupMode = "data";
  document.getElementById("modeDataBtn").className = "px-4 py-2 rounded-xl text-sm font-semibold bg-teal-600 text-white";
  document.getElementById("modePulsaBtn").className = "px-4 py-2 rounded-xl text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300";
  renderNominalOptions();
});

document.getElementById("phoneInput").addEventListener("input", (e) => {
  const val = e.target.value.replace(/\D/g, "");
  const detected = detectProvider(val);
  const badge = document.getElementById("detectedProviderBadge");
  if (detected) {
    selectedProvider = detected;
    badge.textContent = detected;
  } else {
    badge.textContent = "Belum terdeteksi";
  }
  updateTopupPreview();
});

function updateTopupPreview() {
  const phone = document.getElementById("phoneInput").value.trim() || "-";
  const offer = selectedTopupOffer ? `${selectedTopupOffer.label} (${formatRupiah(selectedTopupOffer.price)})` : "Belum dipilih";
  document.getElementById("topupPreviewText").textContent = `Tujuan: ${phone} • ${selectedProvider} • ${offer}`;
}

document.getElementById("topupForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const phone = document.getElementById("phoneInput").value.trim();
  const errEl = document.getElementById("phoneError");
  if (!/^08\d{8,11}$/.test(phone)) {
    errEl.textContent = "Nomor HP harus diawali 08 dan terdiri dari 10–13 digit.";
    errEl.classList.remove("hidden");
    return;
  }
  errEl.classList.add("hidden");
  if (!selectedTopupOffer) {
    showToast("Pilih nominal pulsa atau paket data terlebih dahulu.", "error");
    return;
  }
  startPayment({
    category: "PULSA",
    refId: phone,
    title: `${selectedProvider} - ${selectedTopupOffer.label}`,
    amount: selectedTopupOffer.price
  });
});

// Payment Modal
function startPayment(payload) {
  pendingPayment = payload;
  selectedMethod = null;
  clearInterval(qrisTimerInterval);

  document.getElementById("paymentMethodStep").classList.remove("hidden");
  document.getElementById("paymentLoadingStep").classList.add("hidden");
  document.getElementById("receiptStep").classList.add("hidden");
  document.getElementById("methodInstructionBox").classList.add("hidden");
  document.getElementById("paymentErrorMsg").classList.add("hidden");
  document.querySelectorAll(".pay-method-btn").forEach((b) => b.classList.remove("active"));

  document.getElementById("paymentSummaryBox").innerHTML = `
    <div class="flex justify-between"><span>Kategori</span><strong>${payload.category}</strong></div>
    <div class="flex justify-between"><span>ID / Tujuan</span><span class="font-mono">${payload.refId}</span></div>
    <div class="flex justify-between"><span>Deskripsi</span><span>${payload.title}</span></div>
    <div class="flex justify-between text-base font-extrabold pt-1 border-t border-slate-200 dark:border-slate-700">
      <span>Total Bayar</span><span class="text-teal-700 dark:text-teal-300">${formatRupiah(payload.amount)}</span>
    </div>
  `;
  document.getElementById("paymentModal").classList.remove("hidden");
}

function closePaymentModal() {
  clearInterval(qrisTimerInterval);
  document.getElementById("paymentModal").classList.add("hidden");
}

document.querySelectorAll(".pay-method-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    selectedMethod = btn.dataset.method;
    document.querySelectorAll(".pay-method-btn").forEach((b) => b.classList.toggle("active", b === btn));
    const box = document.getElementById("methodInstructionBox");
    box.classList.remove("hidden");
    clearInterval(qrisTimerInterval);

    if (selectedMethod === "VA") {
      const vaNum = "8808" + Date.now().toString().slice(-10);
      box.innerHTML = `<p class="font-bold">Nomor Virtual Account (BCA / BNI / Mandiri):</p><p class="font-mono text-base text-teal-700 dark:text-teal-300">${vaNum}</p><p class="text-slate-500">Transfer sesuai nominal sebelum batas waktu simulasi.</p>`;
    } else if (selectedMethod === "QRIS") {
      let seconds = 300;
      box.innerHTML = `<p class="font-bold">Scan QRIS Simulasi • Sisa waktu: <span id="qrisCountdown">05:00</span></p><div id="qrisCanvas" class="flex justify-center py-2"></div>`;
      if (window.QRCode) {
        new QRCode(document.getElementById("qrisCanvas"), {
          text: `BAYARKITA|${pendingPayment.refId}|${pendingPayment.amount}`,
          width: 140,
          height: 140
        });
      }
      qrisTimerInterval = setInterval(() => {
        seconds -= 1;
        const el = document.getElementById("qrisCountdown");
        if (!el || seconds <= 0) {
          clearInterval(qrisTimerInterval);
          return;
        }
        const m = String(Math.floor(seconds / 60)).padStart(2, "0");
        const s = String(seconds % 60).padStart(2, "0");
        el.textContent = `${m}:${s}`;
      }, 1000);
    } else {
      box.innerHTML = `<p class="font-bold">Kode Teller / Kasir: <span class="font-mono">TK-${Math.floor(100000 + Math.random() * 900000)}</span></p><p class="text-slate-500">Lokasi: Gerai BayarKita Balaraja, Pamulang, atau JDC.</p>`;
    }
  });
});

document.getElementById("confirmPayBtn").addEventListener("click", () => {
  const errEl = document.getElementById("paymentErrorMsg");
  if (!selectedMethod) {
    errEl.textContent = "Silakan pilih salah satu metode pembayaran terlebih dahulu.";
    errEl.classList.remove("hidden");
    return;
  }
  if (state.balance < pendingPayment.amount) {
    errEl.textContent = "Saldo simulasi tidak mencukupi. Silakan Top Up Saldo terlebih dahulu.";
    errEl.classList.remove("hidden");
    return;
  }
  errEl.classList.add("hidden");

  document.getElementById("paymentMethodStep").classList.add("hidden");
  document.getElementById("paymentLoadingStep").classList.remove("hidden");

  setTimeout(() => {
    state.balance -= pendingPayment.amount;
    if (pendingPayment.billKey) state.paidBills.push(pendingPayment.billKey);
    if (pendingPayment.sppCodes) state.paidSppCodes.push(...pendingPayment.sppCodes);

    const tx = {
      id: generateTxId(),
      date: new Date().toLocaleString("id-ID"),
      category: pendingPayment.category,
      refId: pendingPayment.refId,
      title: pendingPayment.title,
      method: selectedMethod,
      amount: pendingPayment.amount
    };
    state.transactions.unshift(tx);
    saveState();
    updateDashboard();

    const sppMap = getCombinedSppData();
    if (activeSppNim && sppMap[activeSppNim]) {
      renderSppTable(activeSppNim, sppMap[activeSppNim]);
    }

    showReceipt(tx);
    showToast("Pembayaran berhasil diproses!", "success");
  }, 1200);
});

function showReceipt(tx) {
  document.getElementById("paymentLoadingStep").classList.add("hidden");
  document.getElementById("receiptStep").classList.remove("hidden");

  const html = `
    <div class="text-center border-b border-slate-200 dark:border-slate-700 pb-2">
      <div class="font-extrabold text-base text-teal-700 dark:text-teal-300">STRUK PEMBAYARAN BAYARKITA</div>
      <div class="text-xs text-slate-500">${tx.id} • ${tx.date}</div>
    </div>
    <div class="flex justify-between"><span>Kategori</span><strong>${tx.category}</strong></div>
    <div class="flex justify-between"><span>ID / Tujuan</span><span class="font-mono">${tx.refId}</span></div>
    <div class="flex justify-between"><span>Detail</span><span>${tx.title}</span></div>
    <div class="flex justify-between"><span>Metode</span><strong>${tx.method}</strong></div>
    <div class="flex justify-between text-base font-extrabold pt-2 border-t border-slate-200 dark:border-slate-700">
      <span>Total Dibayar</span><span>${formatRupiah(tx.amount)}</span>
    </div>
  `;
  document.getElementById("receiptContent").innerHTML = html;
  document.getElementById("printableReceipt").innerHTML = html;

  document.getElementById("downloadPdfBtn").onclick = () => {
    if (!window.jspdf?.jsPDF) {
      showToast("jsPDF belum termuat.", "error");
      return;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("STRUK PEMBAYARAN BAYARKITA", 20, 22);
    doc.setFontSize(11);
    doc.text(`ID Transaksi : ${tx.id}`, 20, 38);
    doc.text(`Tanggal      : ${tx.date}`, 20, 46);
    doc.text(`Kategori     : ${tx.category}`, 20, 54);
    doc.text(`ID / Tujuan  : ${tx.refId}`, 20, 62);
    doc.text(`Detail       : ${tx.title}`, 20, 70);
    doc.text(`Metode       : ${tx.method}`, 20, 78);
    doc.text(`Total Bayar  : ${formatRupiah(tx.amount)}`, 20, 90);
    doc.save(`${tx.id}.pdf`);
  };
}

function openTopupSaldoModal() {
  const raw = prompt("Masukkan nominal top up saldo (Rp), misal 50000 atau 100000:", "100000");
  if (raw === null) return;

  const nominal = Number(raw.replace(/\D/g, ""));
  if (!Number.isFinite(nominal) || nominal < 10000) {
    showToast("Nominal minimal Rp10.000.", "error");
    return;
  }

  state.balance += nominal;
  state.transactions.unshift({
    id: generateTxId(),
    date: new Date().toLocaleString("id-ID"),
    category: "TOPUP_SALDO",
    refId: state.user.nim,
    title: "Top Up Saldo Simulasi",
    method: "SALDO_DEMO",
    amount: nominal
  });
  saveState();
  updateDashboard();
  showToast(`Saldo simulasi bertambah ${formatRupiah(nominal)}!`, "success");
}

// History & Chart
function renderHistory() {
  const filter = document.getElementById("historyFilter").value;
  const tbody = document.getElementById("historyTableBody");
  const filtered = state.transactions.filter((t) => filter === "ALL" || t.category === filter);

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="px-4 py-8 text-center text-slate-400">Belum ada transaksi.</td></tr>`;
  } else {
    tbody.innerHTML = filtered.map((t) => `
      <tr>
        <td class="px-4 py-3 font-mono text-xs">${t.id}</td>
        <td class="px-4 py-3"><span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-teal-50 text-teal-700">${t.category}</span></td>
        <td class="px-4 py-3">${t.title} <span class="text-xs text-slate-400">(${t.refId})</span></td>
        <td class="px-4 py-3 text-xs font-semibold">${t.method}</td>
        <td class="px-4 py-3 font-bold">${formatRupiah(t.amount)}</td>
        <td class="px-4 py-3">
          <button type="button" onclick='reprintTx("${t.id}")' class="text-xs text-teal-700 dark:text-teal-300 underline">Struk</button>
        </td>
      </tr>
    `).join("");
  }

  renderSpendingChart();
}

function reprintTx(id) {
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return;
  pendingPayment = tx;
  document.getElementById("paymentSummaryBox").innerHTML = `<div class="text-xs text-slate-500">Arsip Bukti Transaksi</div>`;
  document.getElementById("paymentMethodStep").classList.add("hidden");
  document.getElementById("paymentLoadingStep").classList.add("hidden");
  showReceipt(tx);
  document.getElementById("paymentModal").classList.remove("hidden");
}

function renderSpendingChart() {
  const ctx = document.getElementById("spendingChart");
  if (!ctx || !window.Chart) return;
  const categories = ["PLN", "PDAM", "INTERNET", "SEMINAR", "SPP", "PULSA"];
  const totals = categories.map((cat) =>
    state.transactions.filter((t) => t.category === cat).reduce((s, t) => s + t.amount, 0)
  );
  if (spendingChartInstance) spendingChartInstance.destroy();
  spendingChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: categories,
      datasets: [{
        label: "Pengeluaran (Rp)",
        data: totals,
        backgroundColor: "#0d9488",
        borderRadius: 8
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });
}

document.getElementById("historyFilter").addEventListener("change", renderHistory);
document.getElementById("clearHistoryBtn").addEventListener("click", () => {
  state.transactions = [];
  saveState();
  renderHistory();
  updateDashboard();
  showToast("Riwayat transaksi berhasil dihapus.", "info");
});

// Theme Toggle
const themeBtn = document.getElementById("themeToggleBtn");
themeBtn.addEventListener("click", () => {
  const isDark = document.documentElement.classList.toggle("dark");
  document.getElementById("themeIcon").className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
});

// Nav Events
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => navigateTo(btn.dataset.nav));
});
document.getElementById("topupSaldoBtn").addEventListener("click", openTopupSaldoModal);

// Boot
initTopup();
navigateTo("dashboard");