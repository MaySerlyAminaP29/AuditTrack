
import sqlite3
import os
from datetime import date


# Class induk
class Temuan:
    def __init__(self, id_temuan, judul, kategori):
        self.id_temuan = id_temuan
        self.judul = judul
        self.kategori = kategori

    def to_dict(self):
        return {
            "id": self.id_temuan,
            "judul": self.judul,
            "kategori": self.kategori
        }


# Inheritance
class TemuanAudit(Temuan):
    def __init__(self, id_temuan, judul, kategori,
                 pic, deadline, status="Open"):
        super().__init__(id_temuan, judul, kategori)

        self.pic = pic
        self.deadline = deadline

        # Encapsulation
        self.__status = "Open"
        self.set_status(status)

    def get_status(self):
        return self.__status

    def set_status(self, status):
        status_valid = ["Open", "On Progress", "Closed"]

        if status not in status_valid:
            raise ValueError("Status tidak valid!")

        self.__status = status

    # Menghitung sisa waktu
    def hitung_sisa_waktu(self):
        batas_waktu = date.fromisoformat(self.deadline)
        return (batas_waktu - date.today()).days

    # Mendeteksi keterlambatan
    def is_overdue(self):
        return (
            self.get_status() != "Closed"
            and self.hitung_sisa_waktu() < 0
        )

    # Polymorphism
    def to_dict(self):
        data = super().to_dict()

        data.update({
            "pic": self.pic,
            "deadline": self.deadline,
            "status": self.get_status(),
            "sisa_waktu": self.hitung_sisa_waktu(),
            "overdue": self.is_overdue()
        })

        return data


# Class pengelolaan database
class AuditManager:
    def __init__(self):
        self.db_path = os.environ.get(
            "AUDITTRACK_DB",
            "audittrack.db"
        )
        self.init_db()

    def connect(self):
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def init_db(self):
        with self.connect() as conn:
            conn.execute("""
                CREATE TABLE IF NOT EXISTS temuan (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    judul TEXT NOT NULL,
                    kategori TEXT NOT NULL,
                    pic TEXT NOT NULL,
                    deadline TEXT NOT NULL,
                    status TEXT NOT NULL
                )
            """)

    def row_to_object(self, row):
        return TemuanAudit(
            row["id"],
            row["judul"],
            row["kategori"],
            row["pic"],
            row["deadline"],
            row["status"]
        )

    def tambah_temuan(self, judul, kategori, pic,
                      deadline, status="Open"):

        if not judul.strip() or not pic.strip():
            raise ValueError("Judul dan PIC wajib diisi!")

        if kategori not in ["Major", "Minor", "Catatan"]:
            raise ValueError("Kategori tidak valid!")

        date.fromisoformat(deadline)

        temuan = TemuanAudit(
            None, judul, kategori,
            pic, deadline, status
        )

        with self.connect() as conn:
            cursor = conn.execute("""
                INSERT INTO temuan
                (judul, kategori, pic, deadline, status)
                VALUES (?, ?, ?, ?, ?)
            """, (
                judul, kategori, pic, deadline, status
            ))

            temuan.id_temuan = cursor.lastrowid

        return temuan.to_dict()

    def tampilkan_temuan(self):
        with self.connect() as conn:
            rows = conn.execute("""
                SELECT * FROM temuan ORDER BY id DESC
            """).fetchall()

        daftar_temuan = []

        for row in rows:
            temuan = self.row_to_object(row)
            daftar_temuan.append(temuan.to_dict())

        return daftar_temuan

    def cari_temuan(self, id_temuan):
        with self.connect() as conn:
            row = conn.execute("""
                SELECT * FROM temuan WHERE id = ?
            """, (id_temuan,)).fetchone()

        if row is None:
            return None

        return self.row_to_object(row)

    def update_temuan(self, id_temuan, judul,
                      kategori, pic, deadline, status):

        temuan = self.cari_temuan(id_temuan)

        if temuan is None:
            raise ValueError("Temuan tidak ditemukan!")

        if not judul.strip() or not pic.strip():
            raise ValueError("Judul dan PIC wajib diisi!")

        if kategori not in ["Major", "Minor", "Catatan"]:
            raise ValueError("Kategori tidak valid!")

        date.fromisoformat(deadline)

        temuan.judul = judul
        temuan.kategori = kategori
        temuan.pic = pic
        temuan.deadline = deadline
        temuan.set_status(status)

        with self.connect() as conn:
            conn.execute("""
                UPDATE temuan
                SET judul = ?, kategori = ?, pic = ?,
                    deadline = ?, status = ?
                WHERE id = ?
            """, (
                judul, kategori, pic,
                deadline, status, id_temuan
            ))

        return temuan.to_dict()

    def hapus_temuan(self, id_temuan):
        with self.connect() as conn:
            cursor = conn.execute("""
                DELETE FROM temuan WHERE id = ?
            """, (id_temuan,))

            if cursor.rowcount == 0:
                raise ValueError("Temuan tidak ditemukan!")

    def ringkasan(self):
        daftar_temuan = self.tampilkan_temuan()

        hasil = {
            "total": len(daftar_temuan),
            "open": 0,
            "on_progress": 0,
            "closed": 0,
            "overdue": 0,
            "persentase": 0
        }

        for temuan in daftar_temuan:
            if temuan["status"] == "Open":
                hasil["open"] += 1

            elif temuan["status"] == "On Progress":
                hasil["on_progress"] += 1

            else:
                hasil["closed"] += 1

            if temuan["overdue"]:
                hasil["overdue"] += 1

        if hasil["total"] > 0:
            hasil["persentase"] = round(
                hasil["closed"] / hasil["total"] * 100,
                1
            )

        return hasil
