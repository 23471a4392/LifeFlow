const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const demoHash = await bcrypt.hash('DemoPass123!', 12);
  const adminHash = await bcrypt.hash('AdminPass123!', 12);

  // Update or create demo@lifeflow.com
  await prisma.user.upsert({
    where: { email: 'demo@lifeflow.com' },
    update: {
      passwordHash: demoHash,
      name: 'LifeFlow Demo User',
    },
    create: {
      email: 'demo@lifeflow.com',
      passwordHash: demoHash,
      name: 'LifeFlow Demo User',
    },
  });
  console.log('User demo@lifeflow.com updated with password: DemoPass123!');

  // Update or create sree@gmail.com
  await prisma.user.upsert({
    where: { email: 'sree@gmail.com' },
    update: {
      passwordHash: demoHash,
      name: 'Sree',
    },
    create: {
      email: 'sree@gmail.com',
      passwordHash: demoHash,
      name: 'Sree',
    },
  });
  console.log('User sree@gmail.com updated with password: DemoPass123!');

  // Update or create admin@lifeflow.com
  await prisma.user.upsert({
    where: { email: 'admin@lifeflow.com' },
    update: {
      passwordHash: adminHash,
      name: 'LifeFlow Admin',
    },
    create: {
      email: 'admin@lifeflow.com',
      passwordHash: adminHash,
      name: 'LifeFlow Admin',
    },
  });
  console.log('User admin@lifeflow.com updated with password: AdminPass123!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
