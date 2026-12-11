import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create admin user
  const adminEmail = process.env.ADMIN_EMAIL || "admin@omixsystems.store";
  const adminPassword = process.env.ADMIN_PASSWORD || "changeme123";

  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { password: hashedPassword },
    create: { email: adminEmail, password: hashedPassword },
  });

  console.log(`Created admin user: ${adminEmail}`);

  // Create initial services
  const services = [
    {
      name: "OMIX Main Website",
      slug: "omix-main-website",
      description: "Primary website at omixsystems.store",
      monitoringUrl: "https://omixsystems.store/api/health",
      displayOrder: 1,
    },
    {
      name: "OMIX Blog",
      slug: "omix-blog",
      description: "Blog platform at blog.omixsystems.store",
      monitoringUrl: "https://blog.omixsystems.store/api/health",
      displayOrder: 2,
    },
    {
      name: "Aide",
      slug: "aide",
      description: "Aide application",
      monitoringUrl: "https://aide.omixsystems.store/api/health",
      displayOrder: 3,
    },
    {
      name: "Bro",
      slug: "bro",
      description: "Bro messaging platform",
      monitoringUrl: "https://bro.omixsystems.store/api/health",
      displayOrder: 4,
    },
    {
      name: "OMIX APIs",
      slug: "omix-apis",
      description: "Public-facing API services",
      monitoringUrl: "https://api.omixsystems.store/health",
      displayOrder: 5,
    },
    {
      name: "Authentication",
      slug: "authentication",
      description: "Authentication infrastructure",
      monitoringUrl: "https://auth.omixsystems.store/health",
      displayOrder: 6,
    },
    {
      name: "Payment Integrations",
      slug: "payment-integrations",
      description: "Configured payment integration endpoints",
      monitoringUrl: "https://payments.omixsystems.store/health",
      displayOrder: 7,
    },
    // New services
    {
      name: "Forge",
      slug: "forge",
      description: "Forge platform at forge.omixsystems.store",
      monitoringUrl: "https://forge.omixsystems.store/api/health",
      displayOrder: 8,
    },
    {
      name: "Decimal",
      slug: "decimal",
      description: "Decimal platform at decimal.omixsystems.store",
      monitoringUrl: "https://decimal.omixsystems.store/api/health",
      displayOrder: 9,
    },
    {
      name: "Market",
      slug: "market",
      description: "Market platform at market.omixsystems.store",
      monitoringUrl: "https://market.omixsystems.store/api/health",
      displayOrder: 10,
    },
    {
      name: "Help",
      slug: "help",
      description: "Help center at help.omixsystems.store",
      monitoringUrl: "https://help.omixsystems.store/api/health",
      displayOrder: 11,
    },
    {
      name: "Bifrost",
      slug: "bifrost",
      description: "Bifrost platform at bifrost.omixsystems.store",
      monitoringUrl: "https://bifrost.omixsystems.store/api/health",
      displayOrder: 12,
    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: service,
      create: {
        ...service,
        httpMethod: "GET",
        expectedStatusCodes: "200",
        timeoutMs: 10000,
        intervalSeconds: 60,
        isEnabled: true,
      },
    });
    console.log(`Created/updated service: ${service.name}`);
  }

  console.log("Seeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });