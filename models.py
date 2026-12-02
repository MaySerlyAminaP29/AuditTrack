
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


# Inheritance (pewarisan)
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

    def to_dict(self):
        data = super().to_dict()
        data.update({
            "pic": self.pic,
            "deadline": self.deadline,
            "status": self.get_status()
        })
        return data


# Class pengelolaan data
class AuditManager:
    def __init__(self):
        self.daftar_temuan = []
        self.next_id = 1

    def tambah_temuan(self, judul, kategori, pic,
                      deadline, status="Open"):

        if not judul.strip() or not pic.strip():
            raise ValueError("Judul dan PIC wajib diisi!")

        if not deadline.strip():
            raise ValueError("Deadline wajib diisi!")

        if kategori not in ["Major", "Minor", "Catatan"]:
            raise ValueError("Kategori tidak valid!")

        temuan = TemuanAudit(
            self.next_id, judul, kategori,
            pic, deadline, status
        )

        self.daftar_temuan.append(temuan)
        self.next_id += 1

        return temuan.to_dict()

    def tampilkan_temuan(self):
        return [
            temuan.to_dict()
            for temuan in self.daftar_temuan
        ]

    def cari_temuan(self, id_temuan):
        for temuan in self.daftar_temuan:
            if temuan.id_temuan == id_temuan:
                return temuan

        return None

    def hapus_temuan(self, id_temuan):
        temuan = self.cari_temuan(id_temuan)

        if temuan is None:
            raise ValueError("Temuan tidak ditemukan!")

        self.daftar_temuan.remove(temuan)

    def ringkasan(self):
        hasil = {
            "total": len(self.daftar_temuan),
            "open": 0,
            "on_progress": 0,
            "closed": 0
        }

        for temuan in self.daftar_temuan:
            if temuan.get_status() == "Open":
                hasil["open"] += 1
            elif temuan.get_status() == "On Progress":
                hasil["on_progress"] += 1
            else:
                hasil["closed"] += 1

        return hasil
