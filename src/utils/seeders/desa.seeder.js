import BaseSeeder from "../../common/base_classes/base-seeder.js";

class DesaSeeder extends BaseSeeder {
  constructor() {
    super();
  }

  async seed(name = "Cibabat") {
    console.time("seed:desa");

    const existing = await this.db.desa.findFirst({
      orderBy: { id: "asc" },
    });

    if (existing) {
      this.log.warn(`Desa already exists: ${existing.name} (id: ${existing.id})`);
      console.timeEnd("seed:desa");
      return;
    }

    const created = await this.db.desa.create({
      data: {
        name,
      },
    });

    this.log.info(`Desa seeded: ${created.name} (id: ${created.id})`);
    console.timeEnd("seed:desa");
  }
}

BaseSeeder.run(async function DesaSeed() {
  const seeder = new DesaSeeder();
  const [, , argName] = process.argv;
  await seeder.seed(argName || "Desa Cibabat");
});

// Contoh penggunaan:
// npm run seed:desa
// npm run seed:desa "Desa Cibabat"
