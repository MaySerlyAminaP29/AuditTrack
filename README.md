
# AuditTrack

## Deskripsi Aplikasi

AuditTrack merupakan aplikasi berbasis web untuk
monitoring tindak lanjut temuan Audit Mutu Internal
(AMI) pada Lembaga Penjaminan Mutu (LPM)
UIN Raden Intan Lampung.

Aplikasi membantu pengelolaan data temuan audit,
pemantauan deadline, penanggung jawab (PIC),
status tindak lanjut, dan progres penyelesaian.

## Fitur Utama

- Dashboard monitoring temuan audit.
- Tambah, tampilkan, edit, dan hapus data (CRUD).
- Klasifikasi temuan Major, Minor, dan Catatan.
- Status Open, On Progress, dan Closed.
- Pencarian dan filter data temuan.
- Perhitungan sisa waktu penyelesaian.
- Monitoring temuan yang melewati deadline.
- Persentase progres penyelesaian temuan.
- Penyimpanan data menggunakan SQLite.
- REST API dan error handling.
- Containerization menggunakan Docker.

## Teknologi

- Python
- Flask
- SQLite
- HTML
- CSS
- JavaScript
- REST API
- Docker
- Git dan GitHub

## Struktur Proyek

    AuditTrack/
    ├── static/
    │   ├── script.js
    │   └── style.css
    ├── templates/
    │   └── index.html
    ├── app.py
    ├── models.py
    ├── requirements.txt
    ├── Dockerfile
    ├── .dockerignore
    ├── .gitignore
    └── README.md

## Menjalankan Aplikasi Secara Lokal

Clone repository:

    git clone https://github.com/MaySerlyAminaP29/AuditTrack.git
    cd AuditTrack

Instal dependensi:

    pip install -r requirements.txt

Jalankan aplikasi:

    python app.py

Buka browser:

    http://localhost:5000

## Menjalankan Aplikasi Menggunakan Docker

Build Docker Image:

    docker build -t audittrack .

Jalankan Docker Container:

    docker run -d --name audittrack-container -p 127.0.0.1:5000:5000 -v audittrack-data:/data -e AUDITTRACK_DB=/data/audittrack.db audittrack

Periksa container:

    docker ps

Buka aplikasi:

    http://localhost:5000

Menghentikan container:

    docker stop audittrack-container

Menjalankan kembali container:

    docker start audittrack-container

## Implementasi Pemrograman

Aplikasi menerapkan konsep fundamental pemrograman,
Object-Oriented Programming (OOP), pengelolaan
database, REST API, dan error handling.

## Pengembang

Nama: May Serly Amina Putri

NPM: 2371020015

Program Studi: Sistem Informasi

Fakultas: Sains dan Teknologi

Universitas: UIN Raden Intan Lampung

## Tujuan Pengembangan

Aplikasi dikembangkan sebagai proyek pembelajaran
pemrograman, REST API, GitHub, dan Docker dengan
studi kasus monitoring tindak lanjut temuan audit.
