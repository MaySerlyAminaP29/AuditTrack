
from flask import Flask, jsonify, request, render_template
from models import AuditManager
from datetime import date

app = Flask(__name__)
manager = AuditManager()


# Validasi input
def validasi_input(data):
    if not isinstance(data, dict):
        raise ValueError("Data harus berbentuk JSON object!")

    fields = ["judul", "kategori", "pic", "deadline", "status"]

    for field in fields:
        if field not in data:
            raise ValueError(f"{field} wajib diisi!")

        if not isinstance(data[field], str):
            raise ValueError(f"{field} harus berupa teks!")

        if not data[field].strip():
            raise ValueError(f"{field} tidak boleh kosong!")

    if data["kategori"] not in ["Major", "Minor", "Catatan"]:
        raise ValueError("Kategori tidak valid!")

    if data["status"] not in ["Open", "On Progress", "Closed"]:
        raise ValueError("Status tidak valid!")

    try:
        date.fromisoformat(data["deadline"])
    except ValueError:
        raise ValueError("Format deadline tidak valid!")


# Halaman utama
@app.route("/")
def index():
    return render_template("index.html")


# GET: Menampilkan seluruh temuan
@app.route("/api/temuan", methods=["GET"])
def get_temuan():
    return jsonify(manager.tampilkan_temuan()), 200


# GET: Menampilkan temuan berdasarkan ID
@app.route("/api/temuan/<int:id_temuan>", methods=["GET"])
def get_detail(id_temuan):
    temuan = manager.cari_temuan(id_temuan)

    if temuan is None:
        return jsonify({
            "error": "Temuan tidak ditemukan!"
        }), 404

    return jsonify(temuan.to_dict()), 200


# POST: Menambahkan temuan
@app.route("/api/temuan", methods=["POST"])
def tambah_temuan():
    try:
        data = request.get_json(silent=True)
        validasi_input(data)

        temuan = manager.tambah_temuan(
            data["judul"],
            data["kategori"],
            data["pic"],
            data["deadline"],
            data["status"]
        )

        return jsonify({
            "message": "Temuan berhasil ditambahkan!",
            "data": temuan
        }), 201

    except ValueError as e:
        return jsonify({"error": str(e)}), 400



# PUT: Memperbarui temuan
@app.route("/api/temuan/<int:id_temuan>", methods=["PUT"])
def update_temuan(id_temuan):
    temuan = manager.cari_temuan(id_temuan)

    if temuan is None:
        return jsonify({
            "error": "Temuan tidak ditemukan!"
        }), 404

    try:
        data = request.get_json(silent=True)
        validasi_input(data)

        hasil = manager.update_temuan(
            id_temuan,
            data["judul"],
            data["kategori"],
            data["pic"],
            data["deadline"],
            data["status"]
        )

        return jsonify({
            "message": "Temuan berhasil diperbarui!",
            "data": hasil
        }), 200

    except ValueError as e:
        return jsonify({"error": str(e)}), 400


# DELETE: Menghapus temuan
@app.route("/api/temuan/<int:id_temuan>", methods=["DELETE"])
def delete_temuan(id_temuan):
    try:
        manager.hapus_temuan(id_temuan)

        return jsonify({
            "message": "Temuan berhasil dihapus!"
        }), 200

    except ValueError as e:
        return jsonify({"error": str(e)}), 404


# GET: Ringkasan dashboard
@app.route("/api/dashboard", methods=["GET"])
def dashboard():
    return jsonify(manager.ringkasan()), 200


# Penanganan kesalahan server
@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        "error": "Terjadi kesalahan pada server!"
    }), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
