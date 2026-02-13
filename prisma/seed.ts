import { prisma } from '../src/lib/db'
import bcrypt from 'bcryptjs'

async function main() {
  const hashedPassword = await bcrypt.hash('manung3612345666', 10)

  const user = await prisma.user.upsert({
    where: { email: 'manung36@yahoo.com' },
    update: {},
    create: {
      email: 'manung36@yahoo.com',
      password: hashedPassword,
      name: 'Admin',
      role: 'admin'
    }
  })

  console.log('Created admin user:', user.email)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
