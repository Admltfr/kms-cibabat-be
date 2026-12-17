import BaseService from "../../common/base_classes/base-service.js";
import Roles from "../../common/enums/user-roles.enum.js";

class PosyanduService extends BaseService {
  constructor() {
    super();
  }

  async getAllPosyandu() {
    return await this.db.posyandu.findMany({
      include: {
        desa: true,
      },
      orderBy: { id: "asc" },
    });
  }

  async createPosyandu(body) {
    const { id_desa, nama, alamat, latitude, longitude } = body;

    const desa = await this.db.desa.findUnique({
      where: { id: Number(id_desa) },
    });
    if (!desa) {
      throw this.error.badRequest("Desa tidak ditemukan");
    }

    const namaPosyandu = nama.trim();

    const existingPosyandu = await this.db.posyandu.findFirst({
      where: {
        id_desa: Number(id_desa),
        nama: { equals: namaPosyandu, mode: "insensitive" },
      },
    });

    if (existingPosyandu) {
      throw this.error.badRequest(
        "Nama posyandu sudah digunakan di kelurahan ini",
      );
    }

    const posyandu = await this.db.posyandu.create({
      data: {
        nama,
        alamat,
        latitude: latitude || null,
        longitude: longitude || null,
        id_desa: Number(id_desa),
      },
    });

    return posyandu;
  }

  async getPosyanduById(id) {
    const posyandu = await this.db.posyandu.findUnique({
      where: { id: Number(id) },
      include: {
        desa: true,
      },
    });

    if (!posyandu) {
      throw this.error.notFound("Posyandu tidak ditemukan");
    }

    return posyandu;
  }

  async updatePosyandu(id, body) {
    const posyanduId = Number(id);
    const existing = await this.db.posyandu.findUnique({
      where: { id: posyanduId },
    });

    if (!existing) {
      throw this.error.notFound("Posyandu tidak ditemukan");
    }

    const { id_desa, nama, alamat, latitude, longitude } = body;

    const duplicatePosyandu = await this.db.posyandu.findFirst({
      where: {
        id_desa: Number(id_desa),
        nama,
        NOT: { id: posyanduId },
      },
    });

    if (duplicatePosyandu) {
      throw this.error.badRequest("Nama posyandu sudah digunakan di desa ini");
    }

    const updated = await this.db.posyandu.update({
      where: { id: posyanduId },
      data: {
        nama,
        alamat,
        latitude: latitude || null,
        longitude: longitude || null,
        id_desa: Number(id_desa),
      },
    });

    return updated;
  }

  async deletePosyandu(id) {
    const posyanduId = Number(id);
    const posyandu = await this.db.posyandu.findUnique({
      where: { id: posyanduId },
    });

    if (!posyandu) {
      throw this.error.notFound("Posyandu tidak ditemukan");
    }

    await this.db.posyandu.delete({
      where: { id: posyanduId },
    });

    return null;
  }

  async getKaderPosyandu() {
    return await this.db.user.findMany({
      where: {
        role: {
          role: Roles.KaderPosyandu,
        },
      },
      include: {
        role: true,
        desa: true,
        posyandu: true,
      },
    });
  }

  async deleteKaderPosyandu(userId) {
    const id = Number(userId);
    const user = await this.db.user.findFirst({
      where: {
        id,
        role: {
          role: Roles.KaderPosyandu,
        },
      },
    });

    if (!user) {
      throw this.error.notFound("Kader Posyandu tidak ditemukan");
    }

    await this.db.user.delete({
      where: { id },
    });

    return null;
  }

  async getTenagaKesehatan() {
    return await this.db.user.findMany({
      where: {
        role: {
          role: Roles.TenagaKesehatan,
        },
      },
      include: {
        role: true,
        desa: true,
        posyandu: true,
      },
    });
  }

  async deleteTenagaKesehatan(userId) {
    const id = Number(userId);
    const user = await this.db.user.findFirst({
      where: {
        id,
        role: {
          role: Roles.TenagaKesehatan,
        },
      },
    });

    if (!user) {
      throw this.error.notFound("Tenaga Kesehatan tidak ditemukan");
    }

    await this.db.user.delete({
      where: { id },
    });

    return null;
  }

  async getApprovedOrangTua(currentUser) {
    const orangtua = await this.db.user.findMany({
      where: {
        role: {
          role: Roles.OrangTua,
        },
        id_desa: currentUser.id_desa,
        id_posyandu: currentUser.id_posyandu,
        status: true,
      },
      include: {
        role: true,
        desa: true,
        posyandu: true,
      },
    });

    return orangtua;
  }

  async getOrangTuaListByPosyandu(kader) {
    if (!kader.id_posyandu) {
      throw this.error.notFound("Kader tidak terkait dengan posyandu");
    }

    const orangTua = await this.db.user.findMany({
      where: {
        id_posyandu: kader.id_posyandu,
        role: {
          role: Roles.OrangTua,
        },
        NOT: {
          id: kader.id,
        },
      },
      include: {
        role: true,
        desa: true,
        posyandu: true,
      },
    });

    return orangTua;
  }

  async approveOrangTua(kader, parentId, status) {
    if (!kader.id_posyandu) {
      throw this.error.notFound("Kader tidak terkait dengan posyandu");
    }

    const id = Number(parentId);
    const parent = await this.db.user.findFirst({
      where: {
        id,
        id_posyandu: kader.id_posyandu,
        role: {
          role: Roles.OrangTua,
        },
      },
    });

    if (!parent) {
      throw this.error.notFound("Orang tua tidak ditemukan pada posyandu ini");
    }

    const updated = await this.db.user.update({
      where: { id },
      data: {
        status: Boolean(Number(status)),
      },
    });

    return updated;
  }
}

export default new PosyanduService();
