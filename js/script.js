/* ===== NAVBAR SCROLL ===== */
const nav = document.querySelector("nav");
const updateNav = () => nav.classList.toggle("scrolled", window.scrollY > 50);
window.addEventListener("scroll", updateNav, { passive: true });
updateNav();

/* ===== MENU HP ===== */
const menuToggle = document.querySelector(".menu-toggle");
const menu = document.querySelector("nav ul");

function setMenu(open) {
    menu.classList.toggle("active", open);
    menuToggle.setAttribute("aria-expanded", String(open));
}

menuToggle.addEventListener("click", () => setMenu(!menu.classList.contains("active")));
// Menu otomatis tertutup setelah memilih halaman
menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));

/* ===== SLIDER FOTO =====
   Tambah atau kurangi foto cukup dengan mengubah angka jumlahnya. */
const daftarFoto = (folder, nama, jumlah) =>
    Array.from({ length: jumlah }, (_, i) => `${folder}/${nama}${i ? ` (${i + 1})` : ""}.png`);

const sliders = {
    kebersamaan: daftarFoto("images", "Kebersamaan", 8),
    penyembahan: daftarFoto("images1", "PENYEMBAHAN", 5),
    komsel: daftarFoto("images2", "KOMSEL", 6),
    activity: daftarFoto("images3", "Aktivitas", 6)
};

document.querySelectorAll("[data-slider]").forEach(card => {
    const foto = sliders[card.dataset.slider];
    const img = card.querySelector("img");
    let index = 0;
    let timer;

    function geser(arah) {
        index = (index + arah + foto.length) % foto.length;
        img.src = foto[index];
    }

    // Waktu 5 detik dihitung ulang setiap kali tombol ditekan
    function mulaiOtomatis() {
        clearInterval(timer);
        timer = setInterval(() => geser(1), 5000);
    }

    card.querySelector(".prev").addEventListener("click", () => { geser(-1); mulaiOtomatis(); });
    card.querySelector(".next").addEventListener("click", () => { geser(1); mulaiOtomatis(); });
    mulaiOtomatis();
});

/* ===== RENUNGAN HARIAN (Google Sheets) ===== */
const SHEET_ID = "1S9z8pyTmzbkaVYfO4clYYLLLVraSMooj3G9PvVSW_yM";
const API_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json`;

function buatElemen(tag, className, teks) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = teks;
    return el;
}

async function loadRenungan() {
    const container = document.getElementById("renungan");
    try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        const payload = JSON.parse(text.replace(/^[^\(]*\(|\);?$/g, ""));
        const table = payload.table;

        if (!table || !table.rows || table.rows.length === 0) {
            container.replaceChildren(buatElemen("h3", "", "Belum ada renungan."));
            return;
        }

        const cols = table.cols.map(c => (c.label || c.id || "").trim());
        const latest = {};
        (table.rows[table.rows.length - 1].c || []).forEach((cell, i) => {
            latest[cols[i] || `col_${i}`] = cell && cell.v != null ? cell.v : "";
        });

        const keys = Object.keys(latest);
        const ambil = (pola, urutan) => latest[keys.find(k => pola.test(k)) || keys[urutan]] || "";

        container.replaceChildren(
            buatElemen("div", "judul", ambil(/judul|title/i, 0) || "Renungan Harian"),
            buatElemen("div", "ayat", ambil(/ayat|verse/i, 1)),
            buatElemen("div", "isi", ambil(/isi|content|body|text/i, 2)),
            buatElemen("div", "penulis", ambil(/penulis|author/i, 3))
        );
    } catch (err) {
        console.error(err);
        container.replaceChildren(
            buatElemen("h3", "", "Gagal mengambil data."),
            buatElemen("p", "", "Periksa Sheet ID atau koneksi.")
        );
    }
}

loadRenungan();
