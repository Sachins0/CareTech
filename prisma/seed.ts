// prisma/seed.ts
// This script fills the database with realistic sample data for development.
// Run it with: npx prisma db seed
// (after adding "prisma": { "seed": "ts-node prisma/seed.ts" } to package.json)

import { PrismaClient } from "@prisma/client";

// Always instantiate PrismaClient once — never create it inside a function
const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // deleteMany first so re-running the seed doesn't duplicate data
  // Children/dependents MUST be deleted before parents (foreign key constraints!)
  await prisma.incident.deleteMany();
  await prisma.youngPerson.deleteMany();
  await prisma.careHome.deleteMany();
  await prisma.staffUser.deleteMany();

  // Seed 2 staff accounts so we can test Role-Based Access Control (RBAC)
  await prisma.staffUser.createMany({
    data: [
      {
        email: "sarah@lief.care",
        name: "Sarah Johnson",
        password: "password123", // Demo only — in production Auth0 handles password hashing
        role: "manager",
        editPrivileges: ["incident", "signoff"],
        pinCode: "1234",
      },
      {
        email: "alex@lief.care",
        name: "Alex Davies",
        password: "password123",
        role: "support_worker",
        editPrivileges: ["incident"], // Can log incidents, CANNOT sign them off!
        pinCode: "0000",
      },
    ],
  });

  // Create 3 care homes with young persons attached
  const oakwood = await prisma.careHome.create({
    data: {
      name: "Oakwood House",
      location: "Manchester",
      status: "active",
      manager: "Sarah Johnson",
      phone: "0161 234 5678",
      // Nested create: create YPs at the same time as the home
      youngPersons: {
        create: [
          { name: "Alex Turner",   dateOfBirth: new Date("2008-03-15"), roomNumber: "1A" },
          { name: "Jamie Lee",     dateOfBirth: new Date("2009-07-22"), roomNumber: "1B" },
          { name: "Sam Patel",     dateOfBirth: new Date("2010-01-10"), roomNumber: "2A" },
          { name: "Riley Morgan",  dateOfBirth: new Date("2007-11-30"), roomNumber: "2B" },
        ],
      },
    },
  });

  const sunrise = await prisma.careHome.create({
    data: {
      name: "Sunrise Cottage",
      location: "Leeds",
      status: "review",
      manager: "David Patel",
      phone: "0113 345 6789",
      youngPersons: {
        create: [
          { name: "Casey Brown",  dateOfBirth: new Date("2009-05-18"), roomNumber: "1A" },
          { name: "Jordan Smith", dateOfBirth: new Date("2011-02-28"), roomNumber: "1B" },
          { name: "Taylor Reed",  dateOfBirth: new Date("2008-09-14"), roomNumber: "2A" },
        ],
      },
    },
  });

  const riverside = await prisma.careHome.create({
    data: {
      name: "Riverside Lodge",
      location: "Sheffield",
      status: "inspection",
      manager: "Emma Williams",
      phone: "0114 456 7890",
      youngPersons: {
        create: [
          { name: "Morgan Blake",  dateOfBirth: new Date("2010-06-20"), roomNumber: "1A" },
          { name: "Drew Harper",   dateOfBirth: new Date("2009-12-05"), roomNumber: "1B" },
          { name: "Quinn Adams",   dateOfBirth: new Date("2011-04-17"), roomNumber: "2A" },
          { name: "Avery Chase",   dateOfBirth: new Date("2008-08-25"), roomNumber: "2B" },
          { name: "Reese Cooper",  dateOfBirth: new Date("2010-10-12"), roomNumber: "3A" },
        ],
      },
    },
  });

  // Update youngPersonsCount to match actual YPs
  await prisma.careHome.update({ where: { id: oakwood.id },  data: { youngPersonsCount: 4 } });
  await prisma.careHome.update({ where: { id: sunrise.id },  data: { youngPersonsCount: 3 } });
  await prisma.careHome.update({ where: { id: riverside.id }, data: { youngPersonsCount: 5 } });

  console.log("✅ Seeded:");
  console.log(`   Oakwood House   — 4 YPs`);
  console.log(`   Sunrise Cottage — 3 YPs`);
  console.log(`   Riverside Lodge — 5 YPs`);
  console.log(`   Staff users     — sarah@lief.care (manager), alex@lief.care (support_worker)`);
}

// Always disconnect Prisma when the script finishes
main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
