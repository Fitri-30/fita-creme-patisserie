const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz3dq0F-46XtlG4NBU9trxGEKGVcwPBxkwdLbV0T8BSn8uEq1lTkjmPySl-W5W8rcDDPQ/exec";

// Nomor WhatsApp Admin Fita Crème & Patisserie (ganti dengan nomor kalian jika perlu, awali 62)
const ADMIN_WA = "6281234567890";

// Daftar harga dasar dessert & foto preview masing-masing menu
const HARGA_DESSERT = {
  "Korean Bento Cake (Lunchbox)": 65000,
  "Artisan Silk Pudding Hampers": 75000,
  "Dessert Jar Gift Box": 85000,
  "Whole Birthday Tart / Cake": 145000,
};

const FOTO_DESSERT = {
  "Korean Bento Cake (Lunchbox)": "https://images.unsplash.com/photo-1621303837174-89787a7d4729?auto=format&fit=crop&w=600&q=80",
  "Artisan Silk Pudding Hampers": "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=600&q=80",
  "Dessert Jar Gift Box": "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=600&q=80",
  "Whole Birthday Tart / Cake": "https://images.unsplash.com/photo-1535141192574-5d4897c12636?auto=format&fit=crop&w=600&q=80",
};

const HARGA_UKURAN = {
  "Mini / Personal (10cm / Box isi 4)": 0,
  "Medium / Party (16cm / Box isi 6)": 45000,
  "Large / Celebration (20cm / Box isi 9)": 95000,
};

const HARGA_PER_AKSESORIS = 8000;

// Daftar Kode Voucher Promo
const KODE_PROMO = {
  SWEET10: 0.1, // Diskon 10%
  FITA15: 0.15, // Diskon 15%
  ULTAH20: 0.2, // Diskon 20%
};

function formatRupiah(angka) {
  return "Rp " + Math.round(angka).toLocaleString("id-ID");
}

function parseRupiah(teks) {
  if (!teks) return 0;
  return parseInt(String(teks).replace(/[^0-9]/g, ""), 10) || 0;
}

function updateLivePreview() {
  const jenisEl = document.getElementById("jenis_buket");
  const ucapanEl = document.getElementById("ucapan");
  const imgPreview = document.getElementById("preview-img");
  const teksPreview = document.getElementById("preview-ucapan-text");

  if (jenisEl && imgPreview) {
    imgPreview.src = FOTO_DESSERT[jenisEl.value] || FOTO_DESSERT["Korean Bento Cake (Lunchbox)"];
  }
  if (ucapanEl && teksPreview) {
    const isiUcapan = ucapanEl.value.trim();
    teksPreview.textContent = isiUcapan ? `"${isiUcapan}"` : `"Happy Birthday! Semoga harimu semanis kue ini ✨"`;
  }
}

function hitungTotal() {
  const jenisEl = document.getElementById("jenis_buket");
  const ukuranEl = document.getElementById("ukuran");
  const tambahanEl = document.getElementById("tambahan");
  const wrappingEl = document.getElementById("wrapping");
  const promoEl = document.getElementById("kode_promo");

  if (!jenisEl) return 0;

  const jenis = jenisEl.value;
  const ukuran = ukuranEl.value;
  const tambahan = parseInt(tambahanEl.value) || 0;
  const rasa = wrappingEl.value;
  const kodeInput = promoEl ? promoEl.value.trim().toUpperCase() : "";

  const hargaDasar = HARGA_DESSERT[jenis] || 0;
  const biayaUkuran = HARGA_UKURAN[ukuran] || 0;
  const biayaTambahan = tambahan * HARGA_PER_AKSESORIS;
  const subtotal = hargaDasar + biayaUkuran + biayaTambahan;

  // Cek diskon voucher
  const persenDiskon = KODE_PROMO[kodeInput] || 0;
  const nominalDiskon = subtotal * persenDiskon;
  const totalAkhir = subtotal - nominalDiskon;

  // Update status voucher di UI
  const statusPromoEl = document.getElementById("status-promo");
  const barisDiskonEl = document.getElementById("baris-diskon");
  const sumDiskonEl = document.getElementById("sum-diskon");

  if (statusPromoEl && barisDiskonEl && sumDiskonEl) {
    if (persenDiskon > 0) {
      statusPromoEl.innerHTML = `<span class="text-success fw-semibold">✅ Kode <b>${kodeInput}</b> aktif! Diskon ${persenDiskon * 100}%</span>`;
      barisDiskonEl.classList.remove("d-none");
      sumDiskonEl.textContent = `- ${formatRupiah(nominalDiskon)}`;
    } else if (kodeInput !== "") {
      statusPromoEl.innerHTML = `<span class="text-danger">❌ Kode promo tidak valid (Coba: SWEET10 / FITA15)</span>`;
      barisDiskonEl.classList.add("d-none");
    } else {
      statusPromoEl.textContent = "Gunakan kode SWEET10 untuk diskon 10%";
      barisDiskonEl.classList.add("d-none");
    }
  }

  // Update ringkasan UI
  document.getElementById("sum-jenis").textContent = jenis;
  document.getElementById("sum-ukuran").textContent = ukuran;
  document.getElementById("sum-wrapping").textContent = rasa;
  document.getElementById("sum-tambahan").textContent = `${tambahan} item (${formatRupiah(biayaTambahan)})`;
  document.getElementById("sum-dasar").textContent = formatRupiah(hargaDasar + biayaUkuran);
  document.getElementById("sum-total").textContent = formatRupiah(totalAkhir);

  updateLivePreview();
  return totalAkhir;
}

document.addEventListener("DOMContentLoaded", () => {
  // Set tanggal minimal pengambilan = besok (H+1)
  const inputTanggal = document.getElementById("tanggal_ambil");
  if (inputTanggal) {
    const besok = new Date();
    besok.setDate(besok.getDate() + 1);
    const minDateStr = besok.toISOString().split("T")[0];
    inputTanggal.min = minDateStr;
    inputTanggal.value = minDateStr;
  }

  const formCustom = document.getElementById("form-pesanan");
  if (formCustom) {
    ["jenis_buket", "ukuran", "tambahan", "wrapping", "kode_promo", "ucapan"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("change", hitungTotal);
        el.addEventListener("input", hitungTotal);
      }
    });
    hitungTotal();

    formCustom.addEventListener("submit", async (e) => {
      e.preventDefault();

      const btnSubmit = document.getElementById("btn-submit");
      const alertBox = document.getElementById("alert-status");
      const totalHarga = hitungTotal();
      const kodePromo = (document.getElementById("kode_promo")?.value || "").trim().toUpperCase();
      const catatanUcapan = document.getElementById("ucapan").value.trim() || "-";

      const payload = {
        nama: document.getElementById("nama").value.trim(),
        whatsapp: document.getElementById("whatsapp").value.trim(),
        jenis_buket: document.getElementById("jenis_buket").value,
        ukuran: document.getElementById("ukuran").value,
        tambahan: parseInt(document.getElementById("tambahan").value) || 0,
        wrapping: document.getElementById("wrapping").value,
        tanggal_ambil: document.getElementById("tanggal_ambil").value,
        ucapan: KODE_PROMO[kodePromo] ? `${catatanUcapan} [Promo: ${kodePromo}]` : catatanUcapan,
        total_harga: formatRupiah(totalHarga),
      };

      // Susun link otomatis ke WhatsApp Admin
      const pesanWA = encodeURIComponent(
        `Halo Fita Crème & Patisserie! 🍰\nSaya baru saja mengirim pesanan melalui website:\n\n` +
          `• *Nama:* ${payload.nama}\n` +
          `• *Menu:* ${payload.jenis_buket}\n` +
          `• *Ukuran:* ${payload.ukuran}\n` +
          `• *Varian Rasa:* ${payload.wrapping}\n` +
          `• *Ekstra Aksesoris:* ${payload.tambahan} item\n` +
          `• *Tanggal Ambil:* ${payload.tanggal_ambil}\n` +
          `• *Tulisan Kue/Kartu:* ${payload.ucapan}\n` +
          `• *Total Estimasi:* ${payload.total_harga}\n\n` +
          `Mohon konfirmasi jadwal produksinya ya. Terima kasih!`,
      );
      const waLink = `https://wa.me/${ADMIN_WA}?text=${pesanWA}`;

      btnSubmit.disabled = true;
      btnSubmit.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span>Mengirim ke Dapur Patisserie...`;

      try {
        await fetch(SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        alertBox.className = "alert alert-success mt-3 rounded-4";
        alertBox.innerHTML = `
          <strong>✅ Pesanan Dessert Berhasil Dicatat!</strong><br>
          Terima kasih <b>${payload.nama}</b>, pesanan <b>${payload.jenis_buket}</b> senilai <b>${payload.total_harga}</b> telah masuk ke Google Spreadsheet.
          <div class="d-flex flex-wrap gap-2 mt-3">
            <a href="${waLink}" target="_blank" class="btn btn-sm btn-success rounded-pill px-3">💬 Konfirmasi ke WhatsApp Admin</a>
            <a href="antrean.html" class="btn btn-sm btn-patisserie">Lihat Jadwal Produksi &rarr;</a>
          </div>
        `;
        alertBox.classList.remove("d-none");
        formCustom.reset();
        if (inputTanggal) {
          const besok = new Date();
          besok.setDate(besok.getDate() + 1);
          inputTanggal.value = besok.toISOString().split("T")[0];
        }
        hitungTotal();
      } catch (error) {
        alertBox.className = "alert alert-danger mt-3 rounded-4";
        alertBox.textContent = "Terjadi kendala koneksi. Silakan coba lagi.";
        alertBox.classList.remove("d-none");
      } finally {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = `Kirim Pesanan ke Dapur`;
      }
    });
  }

  const tabelAntrean = document.getElementById("tabel-antrean-body");
  if (tabelAntrean) {
    muatAntrean();
  }
});

async function muatAntrean() {
  const tbody = document.getElementById("tabel-antrean-body");
  const loadingEl = document.getElementById("loading-antrean");

  try {
    const res = await fetch(SCRIPT_URL);
    const data = await res.json();

    loadingEl.classList.add("d-none");
    tbody.innerHTML = "";

    // Hitung KPI Statistik Manajerial
    let totalOmzet = 0;
    const hitungMenu = {};

    if (data && data.length > 0) {
      data.forEach((item) => {
        totalOmzet += parseRupiah(item.total_harga);
        const menu = item.jenis_buket || "Lainnya";
        hitungMenu[menu] = (hitungMenu[menu] || 0) + 1;
      });
    }

    // Cari menu terlaris
    let menuTerlaris = "-";
    let maxCount = 0;
    for (const [namaMenu, jumlah] of Object.entries(hitungMenu)) {
      if (jumlah > maxCount) {
        maxCount = jumlah;
        menuTerlaris = `${namaMenu.split(" (")[0]} (${jumlah}x)`;
      }
    }

    // Update Kartu KPI di antrean.html
    const kpiTotalEl = document.getElementById("kpi-total-pesanan");
    const kpiOmzetEl = document.getElementById("kpi-total-omzet");
    const kpiMenuEl = document.getElementById("kpi-menu-terlaris");
    if (kpiTotalEl) kpiTotalEl.textContent = `${data ? data.length : 0} Pesanan`;
    if (kpiOmzetEl) kpiOmzetEl.textContent = formatRupiah(totalOmzet);
    if (kpiMenuEl) kpiMenuEl.textContent = menuTerlaris;

    if (!data || data.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">Belum ada antrean pesanan di Spreadsheet.</td></tr>`;
      return;
    }

    data.reverse().forEach((item, idx) => {
      const tglAmbil = item.tanggal_ambil ? new Date(item.tanggal_ambil).toLocaleDateString("id-ID") : "-";
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><span class="badge bg-secondary">#${data.length - idx}</span></td>
        <td class="fw-bold">${item.nama || "-"}</td>
        <td>${item.jenis_buket || "-"}</td>
        <td>${item.ukuran || "-"}</td>
        <td>${item.wrapping || "-"} (+${item.tambahan || 0} item)</td>
        <td>${tglAmbil}</td>
        <td class="fw-bold" style="color: #8d5b4c;">${item.total_harga || "-"}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    loadingEl.classList.add("d-none");
    tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-danger">Gagal memuat data dari Spreadsheet. Pastikan Web App Apps Script sudah aktif.</td></tr>`;
  }
}
