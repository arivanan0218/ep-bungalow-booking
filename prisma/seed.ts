// prisma/seed.ts
import { prisma } from "../src/lib/prisma";
import { hash } from "bcryptjs";

async function main() {
  // 1) Seed users
  const passwordHash = await hash("password123", 10);

  await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      name: "Test User",
      email: "user@example.com",
      password: passwordHash,
      role: "USER",
    },
  });

  await prisma.user.upsert({
    where: { email: "accountant@example.com" },
    update: {},
    create: {
      name: "Accountant User",
      email: "accountant@example.com",
      password: passwordHash,
      role: "ACCOUNTANT",
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@example.com",
      password: passwordHash,
      role: "ADMIN",
    },
  });

  await prisma.user.upsert({
    where: { email: "caretaker@example.com" },
    update: {},
    create: {
      name: "Caretaker User",
      email: "caretaker@example.com",
      password: passwordHash,
      role: "CARETAKER",
    },
  });

  await prisma.user.upsert({
    where: { email: "newuser@example.com" },
    update: {},
    create: {
      name: "New User",
      email: "newuser@example.com",
      password: passwordHash,
      role: "USER",
    },
  });

  // 2) Seed bungalows + rooms
  // Clear existing first (optional for dev)
  // Delete in correct order to respect foreign key constraints
  await prisma.checkOutLog.deleteMany();
  await prisma.checkInLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.documentUpload.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.bookingGuest.deleteMany();
  await prisma.bookingBed.deleteMany();
  await prisma.bookingRoom.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.provisionalHold.deleteMany();
  await prisma.roomBlock.deleteMany();
  await prisma.bed.deleteMany();
  await prisma.room.deleteMany();
  await prisma.bungalow.deleteMany();
  await prisma.file.deleteMany();

  // Athurugiriya
  const athurugiriya = await prisma.bungalow.create({
    data: {
      name: "Athurugiriya Circuit Bungalow",
      location: "Athurugiriya",
      description:
        "Rooms with AC & Non-AC, attached and shared bathrooms.",
      rooms: {
        create: [
          {
            name: "Room 101",
            type: "AC",
            capacity: 2,
            isDorm: false,
          },
          {
            name: "Room 102",
            type: "NON_AC",
            capacity: 2,
            isDorm: false,
          },
        ],
      },
    },
    include: { rooms: true },
  });

  // Uppuveli
  const uppuveli = await prisma.bungalow.create({
    data: {
      name: "Uppuveli Circuit Bungalow",
      location: "Uppuveli",
      description:
        "Beach-side bungalow with AC & Non-AC rooms.",
      rooms: {
        create: [
          {
            name: "Room 201",
            type: "AC",
            capacity: 2,
            isDorm: false,
          },
          {
            name: "Room 202",
            type: "NON_AC",
            capacity: 3,
            isDorm: false,
          },
        ],
      },
    },
    include: { rooms: true },
  });

  // Dehiwala - rooms + dorm
  const dehiwala = await prisma.bungalow.create({
    data: {
      name: "Dehiwala Circuit Bungalow",
      location: "Dehiwala",
      description:
        "Rooms plus dormitory setup with shared beds and AC/Non-AC.",
      rooms: {
        create: [
          {
            name: "Room 301",
            type: "AC",
            capacity: 2,
            isDorm: false,
          },
          {
            name: "Room 302",
            type: "NON_AC",
            capacity: 2,
            isDorm: false,
          },
          {
            name: "Dorm A",
            type: "DORM",
            capacity: 8,
            isDorm: true,
          },
        ],
      },
    },
    include: { rooms: true },
  });

  // Add beds for Dorm A (Dehiwala)
  const dormA = dehiwala.rooms.find((r: { name: string }) => r.name === "Dorm A");
  if (dormA) {
    const bedCreates = Array.from({ length: 8 }).map((_, i) => ({
      roomId: dormA.id,
      bedLabel: `Bed ${i + 1}`,
      isActive: true,
    }));

    await prisma.bed.createMany({
      data: bedCreates,
    });
  }

  console.log("Seeded users + bungalows + rooms + beds successfully");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
