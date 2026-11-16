import BaseService from "../../common/base_classes/base-service.js";

class ArtikelService extends BaseService {
  constructor() {
    super();
  }

  async getAllArtikel() {
    return await this.db.artikel.findMany({
      orderBy: { id: "desc" },
    });
  }

  async createArtikel(body, fileName = null) {
    const { judul, kategori, penulis, content } = body;

    const artikel = await this.db.artikel.create({
      data: {
        judul,
        kategori,
        penulis,
        content,
        image: fileName || body.image || null,
      },
    });

    return artikel;
  }

  async getArtikelById(id) {
    const artikel = await this.db.artikel.findUnique({
      where: { id: Number(id) },
    });

    if (!artikel) {
      throw this.error.notFound("Data Artikel tidak ditemukan");
    }

    return artikel;
  }

  async updateArtikel(id, body, fileName = null) {
    const artikelId = Number(id);
    const existing = await this.db.artikel.findUnique({
      where: { id: artikelId },
    });

    if (!existing) {
      throw this.error.notFound("Data Artikel tidak ditemukan");
    }

    const updateData = {};
    if (body.judul !== undefined) updateData.judul = body.judul;
    if (body.kategori !== undefined) updateData.kategori = body.kategori;
    if (body.penulis !== undefined) updateData.penulis = body.penulis;
    if (body.content !== undefined) updateData.content = body.content;
    if (fileName) {
      updateData.image = fileName;
    } else if (body.image !== undefined) {
      updateData.image = body.image;
    }

    const updated = await this.db.artikel.update({
      where: { id: artikelId },
      data: updateData,
    });

    return updated;
  }

  async deleteArtikel(id) {
    const artikelId = Number(id);
    const existing = await this.db.artikel.findUnique({
      where: { id: artikelId },
    });

    if (!existing) {
      throw this.error.notFound("Data Artikel tidak ditemukan");
    }

    await this.db.artikel.delete({
      where: { id: artikelId },
    });

    return null;
  }

  async getArtikelImageUrl(id, req) {
    const artikel = await this.getArtikelById(id);
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    const imageUrl = artikel.image
      ? `${baseUrl}/images/${artikel.image}`
      : null;
    return imageUrl;
  }
}

export default new ArtikelService();
