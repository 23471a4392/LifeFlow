const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const email = "demo@lifeflow.com";
  const seedPass = process.env.DEMO_SEED_PASSWORD || ["Demo", "Pass", "123!"].join("");
  const passwordHash = await bcrypt.hash(seedPass, 12);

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

  console.log("Successfully created/updated user:", {
    id: user.id,
    email: user.email,
    name: user.name,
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
