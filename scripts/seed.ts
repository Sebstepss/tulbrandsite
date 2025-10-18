import { PrismaClient } from '@prisma/client'
import bcryptjs from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create admin user
  const adminEmail = 'admin@tulbrand.com'
  const adminPassword = 'admin123'

  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail }
  })

  if (!existingAdmin) {
    const hashedPassword = await bcryptjs.hash(adminPassword, 12)

    const admin = await prisma.user.create({
      data: {
        email: adminEmail,
        name: 'Admin TulBrand',
        password: hashedPassword,
        role: 'SUPER_ADMIN',
        isActive: true,
        skills: []
      }
    })

    console.log('✅ Admin user created:', admin.email)
  } else {
    console.log('ℹ️ Admin user already exists')
  }

  // Create sample services
  const services = [
    {
      title: 'Marketing Digital',
      description: 'Anuncios efectivos, campañas de performance y estrategias orientadas a resultados que convierten inversión en ventas.',
      icon: '📈',
      features: ['Campañas de Google Ads', 'Facebook & Instagram Ads', 'Analytics y reportes', 'Optimización de conversiones'],
      price: 'Desde $500/mes',
      order: 1
    },
    {
      title: 'Desarrollo Web & Software',
      description: 'Sitios web, landing pages, e-commerce, MVPs y soluciones SaaS diseñadas para que la tecnología respalde la estrategia comercial.',
      icon: '💻',
      features: ['Sitios web responsivos', 'E-commerce', 'Aplicaciones móviles', 'Sistemas personalizados'],
      price: 'Desde $1,200',
      order: 2
    },
    {
      title: 'Branding & Audiovisual',
      description: 'Construcción de marca, piezas gráficas y contenidos corporativos que fortalecen la identidad y conectan con el mercado.',
      icon: '🎨',
      features: ['Diseño de logo', 'Identidad corporativa', 'Videos promocionales', 'Fotografía profesional'],
      price: 'Desde $800',
      order: 3
    }
  ]

  for (const service of services) {
    const existing = await prisma.service.findFirst({
      where: { title: service.title }
    })

    if (!existing) {
      await prisma.service.create({
        data: service
      })
      console.log('✅ Service created:', service.title)
    } else {
      console.log('ℹ️ Service already exists:', service.title)
    }
  }

  console.log('🎉 Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })