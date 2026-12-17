import BaseService from "../../common/base_classes/base-service.js";
import {
  hashPassword,
  matchPassword,
  generateToken,
} from "../../utils/auth.util.js";
import Roles from "../../common/enums/user-roles.enum.js";

class AuthService extends BaseService {
  constructor() {
    super();
  }

  async resolveDesaId(id_desa) {
    if (id_desa) {
      const desa = await this.db.desa.findFirst({
        where: { id: Number(id_desa), deleted_at: null },
      });
      if (!desa) {
        throw this.error.badRequest("Desa tidak ditemukan");
      }
      return desa.id;
    }

    const defaultDesa = await this.db.desa.findFirst({
      where: { deleted_at: null },
      orderBy: { id: "asc" },
    });

    if (!defaultDesa) {
      throw this.error.badRequest(
        "Desa belum tersedia. Jalankan seeder desa terlebih dahulu.",
      );
    }

    return defaultDesa.id;
  }

  async login(body, expectedRole = null) {
    const { login, password } = body;

    const isEmail = login.includes("@");
    const where = isEmail ? { email: login } : { username: login };

    if (expectedRole === Roles.Desa) {
      const perangkat = await this.db.akunPerangkatDesa.findFirst({
        where: { ...where, deleted_at: null },
        include: {
          desa: true,
        },
      });

      if (!perangkat) {
        throw this.error.badRequest(
          "Periksa kembali username/email dan password",
        );
      }

      const isMatch = await matchPassword(password, perangkat.password);
      if (!isMatch) {
        throw this.error.badRequest(
          "Periksa kembali username/email dan password",
        );
      }

      const tokenValue = generateToken({
        id: perangkat.id,
        role: Roles.Desa,
        account_type: "perangkat_desa",
        id_desa: perangkat.id_desa,
        id_posyandu: null,
      });

      return {
        token: {
          type: "Bearer",
          value: tokenValue,
        },
        user: {
          id: perangkat.id,
          name: perangkat.nama,
          username: perangkat.username,
          email: perangkat.email,
          jabatan: perangkat.jabatan,
          no_hp: perangkat.no_hp,
          id_desa: perangkat.desa ? perangkat.desa.id : perangkat.id_desa,
          desa_name: perangkat.desa ? perangkat.desa.name : null,
          id_posyandu: null,
          posyandu_name: null,
          role: Roles.Desa,
          status: perangkat.status,
        },
      };
    }

    const user = await this.db.user.findFirst({
      where,
      include: {
        role: true,
        desa: true,
        posyandu: true,
      },
    });

    if (!user && !expectedRole) {
      const perangkat = await this.db.akunPerangkatDesa.findFirst({
        where: { ...where, deleted_at: null },
        include: { desa: true },
      });

      if (perangkat) {
        const isMatch = await matchPassword(password, perangkat.password);
        if (!isMatch) {
          throw this.error.badRequest(
            "Periksa kembali username/email dan password",
          );
        }

        const tokenValue = generateToken({
          id: perangkat.id,
          role: Roles.Desa,
          account_type: "perangkat_desa",
          id_desa: perangkat.id_desa,
          id_posyandu: null,
        });

        return {
          token: {
            type: "Bearer",
            value: tokenValue,
          },
          user: {
            id: perangkat.id,
            name: perangkat.nama,
            username: perangkat.username,
            email: perangkat.email,
            jabatan: perangkat.jabatan,
            no_hp: perangkat.no_hp,
            id_desa: perangkat.desa ? perangkat.desa.id : perangkat.id_desa,
            desa_name: perangkat.desa ? perangkat.desa.name : null,
            id_posyandu: null,
            posyandu_name: null,
            role: Roles.Desa,
            status: perangkat.status,
          },
        };
      }
    }

    if (!user) {
      throw this.error.badRequest(
        "Periksa kembali username/email dan password",
      );
    }

    const userRole = user.role ? user.role.role : null;

    if (expectedRole && userRole !== expectedRole) {
      throw this.error.badRequest(
        "Periksa kembali username/email dan password",
      );
    }

    const isMatch = await matchPassword(
      password,
      user.password,
      userRole === Roles.Admin,
    );
    if (!isMatch) {
      throw this.error.badRequest(
        "Periksa kembali username/email dan password",
      );
    }

    const tokenValue = generateToken({
      id: user.id,
      role: userRole,
      id_desa: user.id_desa,
      id_posyandu: user.id_posyandu,
    });

    return {
      token: {
        type: "Bearer",
        value: tokenValue,
      },
      user: {
        id: user.id,
        name: user.nama,
        username: user.username,
        email: user.email,
        id_desa: user.desa ? user.desa.id : null,
        desa_name: user.desa ? user.desa.name : null,
        id_posyandu: user.posyandu ? user.posyandu.id : null,
        posyandu_name: user.posyandu ? user.posyandu.nama : null,
        role: userRole,
        status: user.status,
      },
    };
  }

  async register(body, roleName) {
    const {
      nama,
      email,
      password,
      alamat,
      id_desa,
      id_posyandu,
      status,
      jabatan,
      no_hp,
    } = body;

    let username = body.username;
    if (roleName === Roles.Desa && !username && !email) {
      username = nama;
    }

    if (!username && !email) {
      throw this.error.badRequest("Username atau email wajib ada");
    }

    if (roleName === Roles.Desa) {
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
          status:
            status !== undefined && status !== null ? Boolean(status) : true,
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

      return {
        desa: created.desa,
        user: {
          id: created.id,
          nama: created.nama,
          username: created.username,
          email: created.email,
          jabatan: created.jabatan,
          role: Roles.Desa,
          status: created.status,
        },
      };
    }

    if (roleName === Roles.OrangTua && id_posyandu) {
      const namaOrtu = nama.trim();

      const existingParent = await this.db.user.findFirst({
        where: {
          nama: { equals: namaOrtu, mode: "insensitive" },
          id_posyandu: Number(id_posyandu),
          role: { role: Roles.OrangTua },
        },
      });

      if (existingParent) {
        throw this.error.badRequest(
          `Nama "${namaOrtu}" sudah terdaftar di Posyandu ini. Jika orangnya berbeda, tambahkan nama tengah atau nama keluarga agar dapat dibedakan.`,
        );
      }
    }

    if (roleName === Roles.KaderPosyandu && id_posyandu) {
      const namaKader = nama.trim();

      const existingKader = await this.db.user.findFirst({
        where: {
          nama: { equals: namaKader, mode: "insensitive" },
          id_posyandu: Number(id_posyandu),
          role: { role: Roles.KaderPosyandu },
        },
      });
      if (existingKader) {
        throw this.error.badRequest(
          `Nama "${namaKader}" sudah terdaftar di Posyandu ini. Jika orangnya berbeda, tambahkan nama tengah atau nama keluarga agar dapat dibedakan.`,
        );
      }
    }

    if (email) {
      const existingEmail = await this.db.user.findFirst({
        where: { email },
      });
      if (existingEmail) {
        throw this.error.badRequest("Email sudah terdaftar", {
          email: ["The email has already been taken."],
        });
      }
    }

    if (username) {
      const existingUsername = await this.db.user.findFirst({
        where: { username },
      });
      if (existingUsername) {
        throw this.error.badRequest("Username sudah terdaftar", {
          username: ["The username has already been taken."],
        });
      }
    }

    const resolvedDesaId = id_desa
      ? await this.resolveDesaId(id_desa)
      : await this.resolveDesaId(null);

    if (roleName !== Roles.TenagaKesehatan && id_posyandu) {
      const posyandu = await this.db.posyandu.findUnique({
        where: { id: Number(id_posyandu) },
      });
      if (!posyandu) {
        throw this.error.badRequest("Posyandu tidak ditemukan");
      }
    }

    let role = await this.db.role.findFirst({
      where: { role: roleName },
    });

    if (!role) {
      role = await this.db.role.create({
        data: { role: roleName },
      });
    }

    const hashedPassword = await hashPassword(password);

    await this.db.user.create({
      data: {
        nama,
        username: username || null,
        email: email || null,
        password: hashedPassword,
        alamat: alamat || null,
        id_desa: resolvedDesaId,
        id_posyandu: id_posyandu ? Number(id_posyandu) : null,
        id_role: role.id,
        status: status !== undefined ? Boolean(status) : false,
      },
    });

    return null;
  }

  async updateUser(id, body) {
    const userId = Number(id);
    const existing = await this.db.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (!existing) {
      throw this.error.notFound("User tidak ditemukan");
    }

    const updateData = {};

    if (body.nama !== undefined) updateData.nama = body.nama;
    if (body.alamat !== undefined) updateData.alamat = body.alamat;
    if (body.status !== undefined) updateData.status = Boolean(body.status);

    if (body.username !== undefined && body.username !== existing.username) {
      if (body.username) {
        const checkUser = await this.db.user.findFirst({
          where: { username: body.username, NOT: { id: userId } },
        });
        if (checkUser) {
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
      updateData.id_desa = body.id_desa ? Number(body.id_desa) : null;
    }

    if (body.id_posyandu !== undefined) {
      updateData.id_posyandu = body.id_posyandu
        ? Number(body.id_posyandu)
        : null;
    }

    await this.db.user.update({
      where: { id: userId },
      data: updateData,
    });

    return null;
  }

  async deleteUser(id) {
    const userId = Number(id);
    const existing = await this.db.user.findUnique({
      where: { id: userId },
    });

    if (!existing) {
      throw this.error.notFound("User tidak ditemukan");
    }

    await this.db.user.delete({
      where: { id: userId },
    });

    return null;
  }

  async getProfile(user) {
    return {
      user: {
        name: user.nama,
      },
    };
  }

  async updateProfile(user, body) {
    const updateData = {};
    const isPerangkatDesa = user.account_type === "perangkat_desa";
    const model = isPerangkatDesa ? this.db.akunPerangkatDesa : this.db.user;

    if (body.nama) updateData.nama = body.nama;

    if (body.username && body.username !== user.username) {
      const checkUsername = await model.findFirst({
        where: { username: body.username, NOT: { id: user.id } },
      });
      if (checkUsername) {
        throw this.error.badRequest("Username sudah digunakan");
      }
      updateData.username = body.username;
    }

    if (body.email && body.email !== user.email) {
      const checkEmail = await model.findFirst({
        where: { email: body.email, NOT: { id: user.id } },
      });
      if (checkEmail) {
        throw this.error.badRequest("Email sudah digunakan");
      }
      updateData.email = body.email;
    }

    if (body.password) {
      updateData.password = await hashPassword(body.password);
    }

    if (isPerangkatDesa) {
      const updated = await this.db.akunPerangkatDesa.update({
        where: { id: user.id },
        data: updateData,
        include: {
          desa: true,
        },
      });

      return {
        user: {
          id: updated.id,
          name: updated.nama,
          username: updated.username,
          email: updated.email,
          jabatan: updated.jabatan,
          no_hp: updated.no_hp,
          id_desa: updated.desa ? updated.desa.id : updated.id_desa,
          id_posyandu: null,
          role: Roles.Desa,
          status: updated.status,
        },
      };
    }

    const updated = await this.db.user.update({
      where: { id: user.id },
      data: updateData,
      include: {
        role: true,
        desa: true,
        posyandu: true,
      },
    });

    return {
      user: {
        id: updated.id,
        name: updated.nama,
        username: updated.username,
        email: updated.email,
        id_desa: updated.desa ? updated.desa.id : null,
        id_posyandu: updated.posyandu ? updated.posyandu.id : null,
        role: updated.role ? updated.role.role : null,
        status: updated.status,
      },
    };
  }
}

export default new AuthService();
