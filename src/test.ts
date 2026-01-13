import 'dotenv/config';
import { PrismaClient, UserRole, ApplicationStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.create({
    data: {
      email: 'test2@example.com',
      passwordHash: 'hashed',
      role: UserRole.USER,
      name: 'Test User',
    },
  });

  console.log(user);

  const app = await prisma.application.create({
    data: {
      title: 'Backend Developer',
      company: 'Google',
      status: ApplicationStatus.APPLIED,
      userId: user.id,
    },
  });

  console.log(app);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
