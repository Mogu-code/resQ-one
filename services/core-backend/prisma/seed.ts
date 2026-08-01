import { PrismaClient, UserRole, AgencyType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const fireAgency = await prisma.agency.upsert({
    where: { id: "00000000-0000-0000-0000-000000000001" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000001",
      name: "City Fire Department",
      type: AgencyType.FIRE,
    },
  });

  const disasterMgmtAgency = await prisma.agency.upsert({
    where: { id: "00000000-0000-0000-0000-000000000002" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000002",
      name: "District Disaster Management Authority",
      type: AgencyType.DISASTER_MGMT,
    },
  });

  const adminPasswordHash = await bcrypt.hash("Admin@12345", 10);
  const operatorPasswordHash = await bcrypt.hash("Operator@12345", 10);
  const citizenPasswordHash = await bcrypt.hash("Citizen@12345", 10);

  await prisma.user.upsert({
    where: { email: "admin@platform.local" },
    update: {},
    create: {
      name: "System Administrator",
      email: "admin@platform.local",
      passwordHash: adminPasswordHash,
      role: UserRole.SYSTEM_ADMIN,
      agencyId: disasterMgmtAgency.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "operator@platform.local" },
    update: {},
    create: {
      name: "EOC Operator",
      email: "operator@platform.local",
      passwordHash: operatorPasswordHash,
      role: UserRole.OPERATOR,
      agencyId: disasterMgmtAgency.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "citizen@platform.local" },
    update: {},
    create: {
      name: "Demo Citizen",
      email: "citizen@platform.local",
      passwordHash: citizenPasswordHash,
      role: UserRole.CITIZEN,
    },
  });

  await prisma.resource.createMany({
    data: [
      {
        agencyId: fireAgency.id,
        type: "FIRE_TRUCK",
        status: "AVAILABLE",
        locationLat: 28.6139,
        locationLng: 77.209,
      },
      {
        agencyId: fireAgency.id,
        type: "AMBULANCE",
        status: "AVAILABLE",
        locationLat: 28.62,
        locationLng: 77.21,
      },
    ],
    skipDuplicates: true,
  });

  // eslint-disable-next-line no-console
  console.log("Seed complete. Demo users: admin@platform.local / Admin@12345, operator@platform.local / Operator@12345, citizen@platform.local / Citizen@12345");
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
