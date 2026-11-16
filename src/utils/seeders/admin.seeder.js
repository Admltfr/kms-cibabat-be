import BaseSeeder from "../../common/base_classes/base-seeder.js";
import { hashPassword } from "../auth.util.js";

class AdminSeeder extends BaseSeeder {
  constructor() {
    super();
  }

  async seed(email, name, username, password) {
    console.time("seed");

    const normalized = email.toLowerCase();

    const exists = await this.db.user.findUnique({
      where: { email: normalized },
      select: { id: true },
    });

    if (exists) {
      this.log.warn(`Admin with email ${normalized} already exists.`);
      process.exit(0);
    }

    const hashed = await hashPassword(password);

    const created = await this.db.user.create({
      data: {
        email: normalized,
        password: hashed,
        id_role: 2,
        username: username,
        nama: name,
      },
    });

    this.log.info(`Admin seeded: ${created.email}`);

    console.timeEnd("seed");
  }
}

BaseSeeder.run(async function AdminSeed() {
  const seeder = new AdminSeeder();
  const [, , argEmail, argName, argUsername, argPassword] = process.argv;

  if (!argEmail || !argPassword || !argName || !argUsername) {
    seeder.log.warn(
      "Usage: npm run seed:admin <email> <name> <username> <password>",
    );
    process.exit(1);
  }

  await seeder.seed(argEmail, argName, argUsername, argPassword);
});

// Contoh penggunaan:
// npm run seed:admin <email> <name> <username> <password>
