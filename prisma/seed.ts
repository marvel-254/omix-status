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