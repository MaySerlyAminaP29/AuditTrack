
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

    tabel.innerHTML = "";

    if (daftarTemuan.length === 0) {
        tabel.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    Belum ada data temuan audit.
                </td>
            </tr>`;
        return;
    }

    daftarTemuan.forEach((item, index) => {
        tabel.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeHTML(item.judul)}</td>
                <td>${getBadge(item.kategori)}</td>
                <td>${escapeHTML(item.pic)}</td>
                <td>${escapeHTML(item.deadline)}</td>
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
