
const modal = document.getElementById("modal-temuan");
const form = document.getElementById("form-temuan");
const tabel = document.getElementById("tabel-temuan");
const formError = document.getElementById("form-error");

let daftarTemuan = [];

// Fungsi request REST API
async function requestAPI(url, options = {}) {
    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Terjadi kesalahan!");
    }

    return data;
}

// Mencegah input HTML berbahaya
function escapeHTML(value) {
    const element = document.createElement("div");
    element.textContent = value;
    return element.innerHTML;
}

// Menampilkan dashboard

async function loadDashboard() {
    const data = await requestAPI("/api/dashboard");

    document.getElementById("total").textContent = data.total;
    document.getElementById("open").textContent = data.open;
    document.getElementById("on_progress").textContent =
        data.on_progress;
    document.getElementById("closed").textContent = data.closed;
    document.getElementById("overdue").textContent = data.overdue;

    document.getElementById("persentase").textContent =
        data.persentase + "%";

    document.getElementById("progress-fill").style.width =
        data.persentase + "%";

    document.getElementById("progress-info").textContent =
        `${data.closed} dari ${data.total} temuan telah diselesaikan`;
}

// Warna kategori dan status
function getBadge(value) {
    const warna = {
        "Major": "major",
        "Minor": "minor",
        "Catatan": "catatan",
        "Open": "open",
        "On Progress": "progress",
        "Closed": "closed"
    };

    return `<span class="badge badge-${warna[value] || "catatan"}">
                ${escapeHTML(value)}
            </span>`;
}

// Menampilkan data temuan

async function loadTemuan() {
    daftarTemuan = await requestAPI("/api/temuan");
    renderTemuan();
}

// Menampilkan informasi sisa waktu
function formatSisaWaktu(item) {
    if (item.status === "Closed") {
        return '<span class="time-closed">Selesai</span>';
    }

    if (item.overdue) {
        return `<span class="time-overdue">
            Terlambat ${Math.abs(item.sisa_waktu)} hari
        </span>`;
    }

    if (item.sisa_waktu === 0) {
        return '<span class="time-warning">Hari ini</span>';
    }

    if (item.sisa_waktu <= 3) {
        return `<span class="time-warning">
            ${item.sisa_waktu} hari lagi
        </span>`;
    }

    return `<span class="time-normal">
        ${item.sisa_waktu} hari lagi
    </span>`;
}

// Pencarian dan filter data
function renderTemuan() {
    const keyword = document.getElementById("search")
        .value.toLowerCase().trim();

    const kategori = document.getElementById(
        "filter-kategori"
    ).value;

    const status = document.getElementById(
        "filter-status"
    ).value;

    const hasilFilter = daftarTemuan.filter(item => {
        const cocokKeyword =
            item.judul.toLowerCase().includes(keyword) ||
            item.pic.toLowerCase().includes(keyword);

        const cocokKategori =
            !kategori || item.kategori === kategori;

        const cocokStatus = status === "Overdue"
            ? item.overdue
            : !status || item.status === status;

        return cocokKeyword && cocokKategori && cocokStatus;
    });

    tabel.innerHTML = "";

    if (hasilFilter.length === 0) {
        tabel.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    Tidak ada data temuan yang sesuai.
                </td>
            </tr>`;
        return;
    }

    hasilFilter.forEach((item, index) => {
        tabel.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeHTML(item.judul)}</td>
                <td>${getBadge(item.kategori)}</td>
                <td>${escapeHTML(item.pic)}</td>
                <td>${escapeHTML(item.deadline)}</td>
                <td>${formatSisaWaktu(item)}</td>
                <td>${getBadge(item.status)}</td>
                <td>
                    <button class="btn-edit"
                        onclick="editTemuan(${item.id})">
                        Edit
                    </button>

                    <button class="btn-delete"
                        onclick="hapusTemuan(${item.id})">
                        Hapus
                    </button>
                </td>
            </tr>`;
    });
}

// Memperbarui seluruh tampilan
async function refreshData() {
    try {
        await loadTemuan();
        await loadDashboard();
    } catch (error) {
        alert("Gagal memuat data: " + error.message);
    }
}

// Membuka form tambah temuan
document.getElementById("btn-tambah")
    .addEventListener("click", () => {
        form.reset();
        document.getElementById("id-temuan").value = "";
        document.getElementById("modal-title").textContent =
            "Tambah Temuan Audit";

        formError.textContent = "";
        modal.showModal();
    });

// Menutup form
document.getElementById("btn-close")
    .addEventListener("click", () => modal.close());

document.getElementById("btn-batal")
    .addEventListener("click", () => modal.close());

// Menambah dan memperbarui data
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const id = document.getElementById("id-temuan").value;

    const data = {
        judul: document.getElementById("judul").value.trim(),
        kategori: document.getElementById("kategori").value,
        pic: document.getElementById("pic").value.trim(),
        deadline: document.getElementById("deadline").value,
        status: document.getElementById("status").value
    };

    const url = id ? `/api/temuan/${id}` : "/api/temuan";
    const method = id ? "PUT" : "POST";

    try {
        const hasil = await requestAPI(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        modal.close();
        await refreshData();
        alert(hasil.message);

    } catch (error) {
        formError.textContent = error.message;
    }
});

// Mengedit temuan
async function editTemuan(id) {
    try {
        const data = await requestAPI(`/api/temuan/${id}`);

        document.getElementById("id-temuan").value = data.id;
        document.getElementById("judul").value = data.judul;
        document.getElementById("kategori").value = data.kategori;
        document.getElementById("pic").value = data.pic;
        document.getElementById("deadline").value = data.deadline;
        document.getElementById("status").value = data.status;

        document.getElementById("modal-title").textContent =
            "Edit Temuan Audit";

        formError.textContent = "";
        modal.showModal();

    } catch (error) {
        alert(error.message);
    }
}

// Menghapus temuan
async function hapusTemuan(id) {
    const konfirmasi = confirm(
        "Apakah Anda yakin ingin menghapus temuan ini?"
    );

    if (!konfirmasi) {
        return;
    }

    try {
        const hasil = await requestAPI(`/api/temuan/${id}`, {
            method: "DELETE"
        });

        await refreshData();
        alert(hasil.message);

    } catch (error) {
        alert(error.message);
    }
}

// Memuat data saat website dibuka
document.addEventListener("DOMContentLoaded", refreshData);

document.getElementById("search")
    .addEventListener("input", renderTemuan);

document.getElementById("filter-kategori")
    .addEventListener("change", renderTemuan);

document.getElementById("filter-status")
    .addEventListener("change", renderTemuan);

// Navigasi sidebar
document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", function(event) {
        event.preventDefault();

        const target = this.dataset.page;

        document.querySelectorAll(".page-section")
            .forEach(section => {
                section.classList.remove("active");
            });

        document.querySelectorAll(".nav-link")
            .forEach(nav => {
                nav.classList.remove("active");
            });

        document.getElementById(target)
            .classList.add("active");

        this.classList.add("active");

        const breadcrumb = document.querySelector(".topbar span");

        if (breadcrumb) {
            breadcrumb.textContent = target === "dashboard"
                ? "Monitoring / Dashboard"
                : "Monitoring / Data Temuan";
        }

        window.scrollTo(0, 0);
    });
});