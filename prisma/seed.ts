import { prisma } from '../src/lib/prisma'

// -->> User test dummy — login-nya tetap lewat database (password di-hash).
const seedUsers = [
  { email: 'admin@financialflow.com', password: 'admin123', role: 'admin' },
  { email: 'user@financialflow.com', password: 'user123', role: 'member' },
]

for (const u of seedUsers) {
  const password = await Bun.password.hash(u.password)
  await prisma.user.upsert({
    where: { email: u.email },
    update: {},
    create: { email: u.email, password, role: u.role },
  })
  console.log(`seeded: ${u.email} (${u.role})`)
}

await prisma.$disconnect()
