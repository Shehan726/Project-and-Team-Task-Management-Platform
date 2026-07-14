import { PrismaClient, Role, TaskPriority, TaskStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: { name: 'Ada Admin', email: 'admin@example.com', passwordHash, role: Role.admin },
  });

  const pm = await prisma.user.upsert({
    where: { email: 'pm@example.com' },
    update: {},
    create: { name: 'Pat Manager', email: 'pm@example.com', passwordHash, role: Role.project_manager },
  });

  const member = await prisma.user.upsert({
    where: { email: 'member@example.com' },
    update: {},
    create: { name: 'Tia Member', email: 'member@example.com', passwordHash, role: Role.team_member },
  });

  const project = await prisma.project.create({
    data: {
      name: 'Website Relaunch',
      description: 'Redesign and relaunch the company website',
      status: 'active',
      managerId: pm.id,
      members: { create: [{ userId: member.id }] },
    },
  });

  await prisma.task.create({
    data: {
      projectId: project.id,
      title: 'Design homepage mockup',
      description: 'Create a Figma mockup for the new homepage',
      status: TaskStatus.in_progress,
      priority: TaskPriority.high,
      assigneeId: member.id,
      createdBy: pm.id,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  console.log('Seed complete:', { admin: admin.email, pm: pm.email, member: member.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
