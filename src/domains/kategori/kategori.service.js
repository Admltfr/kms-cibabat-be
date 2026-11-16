import BaseService from "../../common/base_classes/base-service.js";

class KategoriService extends BaseService {
  constructor() {
    super();
  }

  async getAllKategori() {
    return await this.db.kategori.findMany({
      orderBy: { id: "asc" },
    });
  }

  async createKategori(body) {
    const { name } = body;
    const kategori = await this.db.kategori.create({
      data: { name },
    });
    return kategori;
  }

  async updateKategori(id, body) {
    const katId = Number(id);
    const existing = await this.db.kategori.findUnique({
      where: { id: katId },
    });

    if (!existing) {
      throw this.error.notFound("Data tidak ditemukan");
    }

    const updated = await this.db.kategori.update({
      where: { id: katId },
      data: { name: body.name },
    });

    return updated;
  }

  async deleteKategori(id) {
    const katId = Number(id);
    const existing = await this.db.kategori.findUnique({
      where: { id: katId },
    });

    if (!existing) {
      throw this.error.notFound("Data tidak ditemukan");
    }

    await this.db.kategori.delete({
      where: { id: katId },
    });

    return null;
  }
}

export default new KategoriService();
