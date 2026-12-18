const billData = {
  pln: {
    "512345678901": { name: "Willyam Gihon", address: "Jl. Raya Balaraja No. 12, Tangerang", period: "Desember 2026", baseAmount: 245000, penalty: 0, dueDate: "20 Des 2026", status: "unpaid" },
    "512345678902": { name: "Budi Santoso", address: "Jl. Pamulang Permai Blok C4", period: "Desember 2026", baseAmount: 410000, penalty: 15000, dueDate: "18 Des 2026", status: "unpaid" },
    "512345678903": { name: "Siti Rahma", address: "Jl. JDC Kav. 8, Tangerang", period: "November 2026", baseAmount: 195000, penalty: 0, dueDate: "20 Nov 2026", status: "paid" },
    "512345678904": { name: "Andi Pratama", address: "Jl. Merdeka No. 45, Jakarta", period: "Desember 2026", baseAmount: 620000, penalty: 25000, dueDate: "22 Des 2026", status: "unpaid" },
    "512345678905": { name: "Dewi Lestari", address: "Jl. Sudirman No. 9, Bekasi", period: "Desember 2026", baseAmount: 315000, penalty: 0, dueDate: "25 Des 2026", status: "unpaid" }
  },
  pdam: {
    "PDAM-8801": { name: "Willyam Gihon", address: "Jl. Raya Balaraja No. 12, Tangerang", period: "Desember 2026", baseAmount: 128000, penalty: 0, dueDate: "21 Des 2026", status: "unpaid" },
    "PDAM-8802": { name: "Rina Wijaya", address: "Jl. Cisauk Raya No. 3", period: "Desember 2026", baseAmount: 175000, penalty: 10000, dueDate: "19 Des 2026", status: "unpaid" },
    "PDAM-8803": { name: "Hendra Kusuma", address: "Jl. Serpong Utara No. 77", period: "Desember 2026", baseAmount: 96000, penalty: 0, dueDate: "24 Des 2026", status: "unpaid" }
  },
  internet: {
    "NET-202601": { name: "Willyam Gihon", address: "Fiber 100 Mbps - Balaraja", period: "Desember 2026", baseAmount: 345000, penalty: 0, dueDate: "20 Des 2026", status: "unpaid" },
    "NET-202602": { name: "Dian Purnama", address: "Fiber 50 Mbps - Pamulang", period: "Desember 2026", baseAmount: 275000, penalty: 0, dueDate: "22 Des 2026", status: "unpaid" },
    "NET-202603": { name: "Fajar Nugroho", address: "Fiber 200 Mbps - BSD", period: "Desember 2026", baseAmount: 550000, penalty: 20000, dueDate: "17 Des 2026", status: "unpaid" }
  },
  seminar: {
    "SEM-2026A": { name: "Workshop Cloud & AI 2026", address: "Auditorium UNPAM Viktor", period: "Batch 1", baseAmount: 150000, penalty: 0, dueDate: "28 Des 2026", status: "unpaid" },
    "SEM-2026B": { name: "Seminar Nasional Informatika", address: "Online Zoom Webinar", period: "Batch 2", baseAmount: 75000, penalty: 0, dueDate: "30 Des 2026", status: "unpaid" },
    "SEM-2026C": { name: "Bootcamp DevOps & Git", address: "Kampus Pusat", period: "Batch 3", baseAmount: 220000, penalty: 0, dueDate: "05 Jan 2027", status: "unpaid" }
  },
  spp: {
    "202310001122": [
      { id: 1, code: "986248962486431", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", amount: 1200000, status: "paid" },
      { id: 2, code: "986248962486432", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", amount: 1200000, status: "paid" },
      { id: 3, code: "986248962486433", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3", amount: 1200000, status: "unpaid" },
      { id: 4, code: "986248962486434", desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-4", amount: 1200000, status: "unpaid" },
      { id: 5, code: "986248962486435", desc: "Praktikum Lab Jaringan & Sistem", amount: 650000, status: "unpaid" },
      { id: 6, code: "986248962486436", desc: "Biaya UTS Semester 20252", amount: 450000, status: "unpaid" },
      { id: 7, code: "986248962486437", desc: "Biaya UAS Semester 20252", amount: 450000, status: "unpaid" },
      { id: 8, code: "986248962486438", desc: "Tagihan UTS | Semester 20252", amount: 500000, status: "unpaid" }
    ],
    "202410002233": [
      { id: 1, code: "986248962486501", desc: "SPP Semester - Cicilan ke-1", amount: 1100000, status: "paid" },
      { id: 2, code: "986248962486502", desc: "SPP Semester - Cicilan ke-2", amount: 1100000, status: "unpaid" },
      { id: 3, code: "986248962486503", desc: "SPP Semester - Cicilan ke-3", amount: 1100000, status: "unpaid" },
      { id: 4, code: "986248962486504", desc: "SPP Semester - Cicilan ke-4", amount: 1100000, status: "unpaid" },
      { id: 5, code: "986248962486505", desc: "Biaya Kemahasiswaan", amount: 250000, status: "unpaid" },
      { id: 6, code: "986248962486506", desc: "Biaya Ujian Semester", amount: 400000, status: "unpaid" }
    ],
    "202510003344": [
      { id: 1, code: "986248962486601", desc: "SPP Semester - Cicilan ke-1", amount: 1300000, status: "unpaid" },
      { id: 2, code: "986248962486602", desc: "SPP Semester - Cicilan ke-2", amount: 1300000, status: "unpaid" },
      { id: 3, code: "986248962486603", desc: "SPP Semester - Cicilan ke-3", amount: 1300000, status: "unpaid" },
      { id: 4, code: "986248962486604", desc: "SPP Semester - Cicilan ke-4", amount: 1300000, status: "unpaid" },
      { id: 5, code: "986248962486605", desc: "Orientasi & Almamater", amount: 550000, status: "paid" },
      { id: 6, code: "986248962486606", desc: "Biaya Perpustakaan Digital", amount: 150000, status: "unpaid" }
    ],
    "231011403298": [
      { id: 1, code: "986248962486701", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-1", amount: 1250000, status: "paid" },
      { id: 2, code: "986248962486702", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-2", amount: 1250000, status: "unpaid" },
      { id: 3, code: "986248962486703", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-3", amount: 1250000, status: "unpaid" },
      { id: 4, code: "986248962486704", desc: "SPP Semester Ganjil 2026/2027 - Cicilan ke-4", amount: 1250000, status: "unpaid" },
      { id: 5, code: "986248962486705", desc: "Praktikum Lab Pemrograman Web", amount: 550000, status: "unpaid" },
      { id: 6, code: "986248962486706", desc: "Tagihan UTS | Semester 20261", amount: 450000, status: "unpaid" }
    ]
  }
};

const providers = [
  { id: "Telkomsel", prefixes: ["0811", "0812", "0813", "0821", "0822", "0823", "0852", "0853"], color: "text-rose-600" },
  { id: "Indosat", prefixes: ["0814", "0815", "0816", "0855", "0856", "0857", "0858"], color: "text-amber-500" },
  { id: "XL Axiata", prefixes: ["0817", "0818", "0819", "0859", "0877", "0878"], color: "text-blue-600" },
  { id: "Axis", prefixes: ["0831", "0832", "0833", "0838"], color: "text-purple-600" },
  { id: "Tri (3)", prefixes: ["0895", "0896", "0897", "0898", "0899"], color: "text-pink-600" },
  { id: "Smartfren", prefixes: ["0881", "0882", "0883", "0884", "0885", "0886", "0887", "0888", "0889"], color: "text-fuchsia-600" }
];

const pulsaNominals = [10000, 25000, 50000, 100000, 200000];
const dataPackages = [
  { label: "Data 5GB / 30 Hari", price: 35000 },
  { label: "Data 15GB / 30 Hari", price: 65000 },
  { label: "Data 30GB / 30 Hari", price: 110000 },
  { label: "Unlimited Apps 30 Hari", price: 85000 }
];