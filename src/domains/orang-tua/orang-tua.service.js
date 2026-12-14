import BaseService from "../../common/base_classes/base-service.js";
import Roles from "../../common/enums/user-roles.enum.js";
import { hashPassword } from "../../utils/auth.util.js";

class OrangTuaService extends BaseService {
  constructor() {
    super();
  }

  sanitize(user) {
    if (!user) return null;
    const { password, remember_token, ...rest } = user;
    return rest;
  }

  async getAllOrangTua(currentUser) {
    const where = {
      role: {
        role: Roles.OrangTua,
      },
      deleted_at: null,
    };

    if (currentUser.role === Roles.KaderPosyandu && currentUser.id_posyandu) {
      where.id_posyandu = currentUser.id_posyandu;
    }

    const list = await this.db.user.findMany({
      where,
      include: {
        role: true,
        desa: true,
        posyandu: true,
      },
      orderBy: { id: "asc" },
    });

    return list.map((item) => this.sanitize(item));
  }

  async getOrangTuaById(id) {
    const userId = Number(id);
    if (isNaN(userId)) {
      throw this.error.badRequest("ID orang tua tidak valid");
    }

    const user = await this.db.user.findFirst({
      where: {
        id: userId,
        role: {
          role: Roles.OrangTua,
        },
        deleted_at: null,
      },
      include: {
        role: true,
        desa: true,
        posyandu: true,
      },
    });

    if (!user) {
      throw this.error.notFound("Data orang tua tidak ditemukan");
    }

    return this.sanitize(user);
  }

  async updateOrangTua(id, body) {
    const userId = Number(id);
    if (isNaN(userId)) {
      throw this.error.badRequest("ID orang tua tidak valid");
    }

    const existing = await this.db.user.findFirst({
      where: {
        id: userId,
        role: {
          role: Roles.OrangTua,
        },
        deleted_at: null,
      },
    });

    if (!existing) {
      throw this.error.notFound("Data orang tua tidak ditemukan");
    }

    const updateData = {};

    if (body.nama !== undefined) updateData.nama = body.nama;
    if (body.alamat !== undefined) updateData.alamat = body.alamat || null;
    if (body.status !== undefined && body.status !== null) {
      updateData.status = Boolean(
        typeof body.status === "boolean" ? body.status : Number(body.status),
      );
    }

    if (body.username !== undefined && body.username !== existing.username) {
      if (body.username) {
        const checkUsername = await this.db.user.findFirst({
          where: { username: body.username, NOT: { id: userId } },
        });
        if (checkUsername) {
          throw this.error.badRequest("Username sudah digunakan");
        }
      }
      updateData.username = body.username || null;
    }

    if (body.email !== undefined && body.email !== existing.email) {
      if (body.email) {
        const checkEmail = await this.db.user.findFirst({
          where: { email: body.email, NOT: { id: userId } },
        });
        if (checkEmail) {
          throw this.error.badRequest("Email sudah digunakan");
        }
      }
      updateData.email = body.email || null;
    }

    if (body.password) {
      updateData.password = await hashPassword(body.password);
    }

    if (body.id_desa !== undefined) {
      if (body.id_desa) {
        const desa = await this.db.desa.findFirst({
          where: { id: Number(body.id_desa), deleted_at: null },
        });
        if (!desa) {
          throw this.error.notFound("Desa tidak ditemukan");
        }
        updateData.id_desa = desa.id;
      } else {
        updateData.id_desa = null;
      }
    }

    if (body.id_posyandu !== undefined) {
      if (body.id_posyandu) {
        const posyandu = await this.db.posyandu.findFirst({
          where: { id: Number(body.id_posyandu), deleted_at: null },
        });
        if (!posyandu) {
          throw this.error.notFound("Posyandu tidak ditemukan");
        }
        updateData.id_posyandu = posyandu.id;
      } else {
        updateData.id_posyandu = null;
      }
    }

    const nextUsername =
      updateData.username !== undefined
        ? updateData.username
        : existing.username;
    const nextEmail =
      updateData.email !== undefined ? updateData.email : existing.email;

    if (!nextUsername && !nextEmail) {
      throw this.error.badRequest("Username atau email wajib ada");
    }

    const updated = await this.db.user.update({
      where: { id: userId },
      data: updateData,
      include: {
        role: true,
        desa: true,
        posyandu: true,
      },
    });

    return this.sanitize(updated);
  }

  async deleteOrangTua(id) {
    const userId = Number(id);
    if (isNaN(userId)) {
      throw this.error.badRequest("ID orang tua tidak valid");
    }

    const existing = await this.db.user.findFirst({
      where: {
        id: userId,
        role: {
          role: Roles.OrangTua,
        },
        deleted_at: null,
      },
    });

    if (!existing) {
      throw this.error.notFound("Data orang tua tidak ditemukan");
    }

    await this.db.$transaction(async (tx) => {
      const jumlahAnak = await tx.anak.count({
        where: { id_orang_tua: userId },
      });

      if (jumlahAnak > 0) {
        throw this.error.badRequest(
          "Orang tua tidak dapat dihapus karena masih memiliki data anak",
        );
      }

      await tx.user.delete({
        where: { id: userId },
      });
    });

    return null;
  }
}

export default new OrangTuaService();
