const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz3dq0F-46XtlG4NBU9trxGEKGVcwPBxkwdLbV0T8BSn8uEq1lTkjmPySl-W5W8rcDDPQ/exec";

// Daftar harga dasar dessert & paket
const HARGA_DESSERT = {
  "Korean Bento Cake (Lunchbox)": 65000,
  "Whole Birthday Tart / Cake": 145000,
  "Artisan Silk Pudding Hampers": 75000,
  "Dessert Jar Gift Box": 85000,
};

const HARGA_UKURAN = {
  "Mini / Personal (10cm / Box isi 4)": 0,
  "Medium / Party (16cm / Box isi 6)": 45000,
  "Large / Celebration (20cm / Box isi 9)": 95000,
};

const HARGA_PER_AKSESORIS = 8000; // per lilin ulir / topper akrilik / ekstra cup

function formatRupiah(angka) {
  return "Rp " + angka.toLocaleString("id-ID");
}

function hitungTotal() {
  const jenisEl = document.getElementById("jenis_buket");
  const ukuranEl = document.getElementById("ukuran");
  const tambahanEl = document.getElementById("tambahan");
  const wrappingEl = document.getElementById("wrapping");

  if (!jenisEl) return 0;

  const jenis = jenisEl.value;
  const ukuran = ukuranEl.value;
  const tambahan = parseInt(tambahanEl.value) || 0;
  const rasa = wrappingEl.value;

  const hargaDasar = HARGA_DESSERT[jenis] || 0;
  const biayaUkuran = HARGA_UKURAN[ukuran] || 0;
  const biayaTambahan = tambahan * HARGA_PER_AKSESORIS;
  const total = hargaDasar + biayaUkuran + biayaTambahan;

  // Update ringkasan UI
  document.getElementById("sum-jenis").textContent = jenis;
  document.getElementById("sum-ukuran").textContent = ukuran;
  document.getElementById("sum-wrapping").textContent = rasa;
  document.getElementById("sum-tambahan").textContent = `${tambahan} item (${formatRupiah(biayaTambahan)})`;
  document.getElementById("sum-dasar").textContent = formatRupiah(hargaDasar + biayaUkuran);
  document.getElementById("sum-total").textContent = formatRupiah(total);

  return total;
}

document.addEventListener("DOMContentLoaded", () => {
  const formCustom = document.getElementById("form-pesanan");
  if (formCustom) {
    ["jenis_buket", "ukuran", "tambahan", "wrapping"].forEach((id) => {
      document.getElementById(id).addEventListener("change", hitungTotal);
      document.getElementById(id).addEventListener("input", hitungTotal);
    });
    hitungTotal();

    formCustom.addEventListener("submit", async (e) => {
      e.preventDefault();

      const btnSubmit = document.getElementById("btn-submit");
      const alertBox = document.getElementById("alert-status");
      const totalHarga = hitungTotal();

      // Tetap gunakan key JSON yang sama agar langsung masuk ke kolom A-J Apps Script
      const payload = {
        nama: document.getElementById("nama").value.trim(),
        whatsapp: document.getElementById("whatsapp").value.trim(),
        jenis_buket: document.getElementById("jenis_buket").value,
        ukuran: document.getElementById("ukuran").value,
        tambahan: parseInt(document.getElementById("tambahan").value) || 0,
        wrapping: document.getElementById("wrapping").value,
        tanggal_ambil: document.getElementById("tanggal_ambil").value,
        ucapan: document.getElementById("ucapan").value.trim() || "-",
        total_harga: formatRupiah(totalHarga),
      };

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
          <strong>Pesanan Dessert Berhasil Dicatat!</strong><br>
          Terima kasih <b>${payload.nama}</b>, pesanan <b>${payload.jenis_buket}</b> senilai <b>${payload.total_harga}</b> telah masuk ke jadwal produksi Google Spreadsheet.
          <div class="mt-2"><a href="antrean.html" class="btn btn-sm btn-patisserie">Lihat Jadwal Produksi &rarr;</a></div>
        `;
        alertBox.classList.remove("d-none");
        formCustom.reset();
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
