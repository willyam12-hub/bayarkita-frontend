function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(Number(amount || 0));
}

function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  const colors = {
    success: "bg-emerald-600 text-white",
    error: "bg-rose-600 text-white",
    info: "bg-slate-900 text-white dark:bg-teal-700"
  };
  const toast = document.createElement("div");
  toast.className = `px-4 py-3 rounded-xl shadow-lg text-sm font-medium ${colors[type] || colors.info}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

function detectProvider(phone) {
  const clean = (phone || "").replace(/\D/g, "");
  for (const p of providers) {
    if (p.prefixes.some((pre) => clean.startsWith(pre))) {
      return p.id;
    }
  }
  return null;
}

function generateTxId() {
  return "BK-" + Date.now().toString().slice(-8) + "-" + Math.floor(100 + Math.random() * 900);
}
