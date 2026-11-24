import BaseService from "../../common/base_classes/base-service.js";
import { hashPassword } from "../../utils/auth.util.js";

class PerangkatDesaService extends BaseService {
  constructor() {
    super();
  }

  sanitize(account) {
    if (!account) return null;
    const { password, ...rest } = account;
    return rest;
  }

  async resolveDesaId(id_desa) {
    if (id_desa) {
      const desa = await this.db.desa.findFirst({
        where: { id: Number(id_desa), deleted_at: null },
      });
      if (!desa) {
        throw this.error.notFound("Desa tidak ditemukan");
      }
      return desa.id;
    }

    const defaultDesa = await this.db.desa.findFirst({
      where: { deleted_at: null },
      orderBy: { id: "asc" },
    });

    if (!defaultDesa) {
      throw this.error.badRequest(
        "Data desa belum tersedia. Jalankan seeder desa terlebih dahulu.",
      );
    }

    return defaultDesa.id;
  }

  async getAllPerangkatDesa() {
    const list = await this.db.akunPerangkatDesa.findMany({
      where: { deleted_at: null },
      include: {
        desa: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { id: "asc" },
    });

    return list.map((item) => this.sanitize(item));
  }

  async getPerangkatDesaById(id) {
    const account = await this.db.akunPerangkatDesa.findFirst({
      where: { id: Number(id), deleted_at: null },
      include: {
        desa: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!account) {
      throw this.error.notFound("Akun perangkat desa tidak ditemukan");
    }

    return this.sanitize(account);
  }

  async createPerangkatDesa(body) {
    const {
      nama,
      username,
      email,
      password,
      jabatan,
      no_hp,
      alamat,
      id_desa,
      status,
    } = body;

    if (!username && !email) {
      throw this.error.badRequest("Username atau email wajib ada");
    }

    if (email) {
      const existingEmail = await this.db.akunPerangkatDesa.findFirst({
        where: { email },
      });
      if (existingEmail) {
        throw this.error.badRequest("Email sudah terdaftar", {
          email: ["The email has already been taken."],
        });
      }
    }

    if (username) {
      const existingUsername = await this.db.akunPerangkatDesa.findFirst({
        where: { username },
      });
      if (existingUsername) {
        throw this.error.badRequest("Username sudah terdaftar", {
          username: ["The username has already been taken."],
        });
      }
    }

    const resolvedDesaId = await this.resolveDesaId(id_desa);
    const hashedPassword = await hashPassword(password);

    const created = await this.db.akunPerangkatDesa.create({
      data: {
        nama,
        username: username || null,
        email: email || null,
        password: hashedPassword,
        jabatan: jabatan || null,
        no_hp: no_hp || null,
        alamat: alamat || null,
        id_desa: resolvedDesaId,
        status: status !== undefined && status !== null ? Boolean(Number(status) || status === true) : true,
      },
      include: {
        desa: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return this.sanitize(created);
  }

  async updatePerangkatDesa(id, body) {
    const accountId = Number(id);
    const existing = await this.db.akunPerangkatDesa.findFirst({
      where: { id: accountId, deleted_at: null },
    });

    if (!existing) {
      throw this.error.notFound("Akun perangkat desa tidak ditemukan");
    }

    const updateData = {};

    if (body.nama !== undefined) updateData.nama = body.nama;
    if (body.jabatan !== undefined) updateData.jabatan = body.jabatan || null;
    if (body.no_hp !== undefined) updateData.no_hp = body.no_hp || null;
    if (body.alamat !== undefined) updateData.alamat = body.alamat || null;
    if (body.status !== undefined && body.status !== null) {
      updateData.status = Boolean(
        typeof body.status === "boolean" ? body.status : Number(body.status),
      );
    }

    if (body.username !== undefined && body.username !== existing.username) {
      if (body.username) {
        const checkUsername = await this.db.akunPerangkatDesa.findFirst({
          where: { username: body.username, NOT: { id: accountId } },
        });
        if (checkUsername) {
          throw this.error.badRequest("Username sudah digunakan");
        }
      }
      updateData.username = body.username || null;
    }

    if (body.email !== undefined && body.email !== existing.email) {
      if (body.email) {
        const checkEmail = await this.db.akunPerangkatDesa.findFirst({
          where: { email: body.email, NOT: { id: accountId } },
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

    if (body.id_desa !== undefined && body.id_desa !== null) {
      updateData.id_desa = await this.resolveDesaId(body.id_desa);
    }

    const nextUsername =
      updateData.username !== undefined ? updateData.username : existing.username;
    const nextEmail =
      updateData.email !== undefined ? updateData.email : existing.email;

    if (!nextUsername && !nextEmail) {
      throw this.error.badRequest("Username atau email wajib ada");
    }

    const updated = await this.db.akunPerangkatDesa.update({
      where: { id: accountId },
      data: updateData,
      include: {
        desa: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return this.sanitize(updated);
  }

  async deletePerangkatDesa(id) {
    const accountId = Number(id);
    const existing = await this.db.akunPerangkatDesa.findFirst({
      where: { id: accountId, deleted_at: null },
    });

    if (!existing) {
      throw this.error.notFound("Akun perangkat desa tidak ditemukan");
    }

    await this.db.akunPerangkatDesa.delete({
      where: { id: accountId },
    });

    return null;
  }
}

export default new PerangkatDesaService();
