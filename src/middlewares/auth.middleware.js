import jwt from "jsonwebtoken";
import BaseError from "../common/base_classes/base-error.js";
import Prisma from "../common/services/prisma.service.js";
import logger from "../utils/logger.util.js";
import Roles from "../common/enums/user-roles.enum.js";

class AuthMiddleware {
  constructor() {
    this.roles = Roles;
    this.prisma = Prisma;
  }

  authenticate = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      logger.warn("Token not found in request headers");
      return next(BaseError.unauthorized("Token not found"));
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      logger.warn("No token provided");
      return next(BaseError.unauthorized("User Have Not Login"));
    }

    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "default_jwt_secret",
      );

      if (!decoded || !decoded.id) {
        logger.warn("Decoded token is invalid or missing required fields");
        return next(BaseError.forbidden("Token Is Invalid Or No Longer Valid"));
      }

      if (decoded.account_type === "perangkat_desa") {
        const perangkat = await this.prisma.akunPerangkatDesa.findFirst({
          where: { id: decoded.id, deleted_at: null },
          include: {
            desa: true,
          },
        });

        if (!perangkat) {
          logger.warn(
            `Akun perangkat desa with ID ${decoded.id} not found in database`,
          );
          return next(BaseError.notFound("User Not Found"));
        }

        delete perangkat.password;

        req.user = perangkat;
        req.user.role = this.roles.Desa;
        req.user.account_type = "perangkat_desa";
        return next();
      }

      const user = await this.prisma.user.findUnique({
        where: { id: decoded.id },
        include: {
          role: true,
          desa: true,
          posyandu: true,
        },
      });

      delete user.password;

      if (!user) {
        logger.warn(`User with ID ${decoded.id} not found in database`);
        return next(BaseError.notFound("User Not Found"));
      }

      req.user = user;
      req.user.role = user.role ? user.role.role : decoded.role;

      next();
    } catch (err) {
      if (err.message === "invalid signature") {
        return next(BaseError.forbidden("Invalid Signature"));
      } else if (err.message === "invalid token") {
        return next(BaseError.forbidden("Invalid Token"));
      } else if (err.message === "jwt expired") {
        return next(BaseError.forbidden("Token Expired"));
      } else {
        return next(BaseError.forbidden("Token Is Invalid Or No Longer Valid"));
      }
    }
  };

  role = (roles = []) => {
    return (req, res, next) => {
      if (!req.user) {
        return next(BaseError.unauthorized("User not authenticated"));
      }

      // SUPER_ADMIN and ADMIN have global access
      if (
        req.user.role === this.roles.SuperAdmin ||
        req.user.role === this.roles.Admin
      ) {
        return next();
      }

      if (roles.length && !roles.includes(req.user.role)) {
        logger.warn(
          `User role ${req.user.role} does not have access. Allowed: ${roles.join(", ")}`,
        );
        return next(BaseError.forbidden("Access Denied"));
      }
      next();
    };
  };
}

export default new AuthMiddleware();
