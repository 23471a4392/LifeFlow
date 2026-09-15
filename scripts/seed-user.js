const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const email = "demo@lifeflow.com";
  const passwordHash = await bcrypt.hash("Password123", 12);

  const user = await prisma.user.upsert({
    where: { email },
    update: { passwordHash },
    create: {
      email,
      name: "LifeFlow Demo User",
      passwordHash,
      profile: {
        create: {
          bloodGroup: "O+",
          allergies: "Penicillin",
          emergencyInstructions: "Call next-of-kin immediately in case of emergency.",
        },
      },
    },
  });

  console.log("Successfully created user:", {
    id: user.id,
    email: user.email,
    name: user.name,
    password: "Password123",
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
