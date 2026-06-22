const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create Categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { name: 'Minuman' },
      update: {},
      create: { name: 'Minuman' },
    }),
    prisma.category.upsert({
      where: { name: 'Makanan' },
      update: {},
      create: { name: 'Makanan' },
    }),
    prisma.category.upsert({
      where: { name: 'Snack' },
      update: {},
      create: { name: 'Snack' },
    }),
  ]);

  console.log('✅ Categories created:', categories.map(c => c.name));

  const minumanId = categories[0].id;

  // Create Products
  const products = [
    { name: 'Teh Original',  priceM: 3000,  priceL: 5000  },
    { name: 'Jeruk Peras',   priceM: 4000,  priceL: 6000  },
    { name: 'Jeruk Nipis',   priceM: 5000,  priceL: 7000  },
    { name: 'Teh Kampul',    priceM: 5000,  priceL: 7000  },
    { name: 'Milk Tea',      priceM: 6000,  priceL: 8000  },
    { name: 'Kopi',          priceM: 5000,  priceL: 7000  },
    { name: 'Susu Putih',    priceM: 5000,  priceL: 7000  },
    { name: 'Susu Coklat',   priceM: 5000,  priceL: 7000  },
    { name: 'Milo',          priceM: 6000,  priceL: 8000  },
    { name: 'Soda Gembira',  priceM: 10000, priceL: 12000 },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { id: products.indexOf(product) + 1 },
      update: {},
      create: {
        categoryId: minumanId,
        name: product.name,
        priceM: product.priceM,
        priceL: product.priceL,
        active: true,
      },
    });
  }

  console.log('✅ Products created:', products.length, 'items');

  // Create Snack products
  const snackId = categories[2].id;
  const snacks = [
    { name: 'Kentang Goreng', priceM: 8000,  priceL: 12000 },
    { name: 'Pisang Goreng',  priceM: 5000,  priceL: 8000  },
    { name: 'Tahu Crispy',   priceM: 6000,  priceL: 10000 },
  ];

  for (const snack of snacks) {
    await prisma.product.create({
      data: {
        categoryId: snackId,
        name: snack.name,
        priceM: snack.priceM,
        priceL: snack.priceL,
        active: true,
      },
    }).catch(() => {}); // skip if already exists
  }

  console.log('✅ Snacks created');

  // Create Users
  const hashedOwner  = await bcrypt.hash('owner123', 10);
  const hashedAdmin  = await bcrypt.hash('admin123', 10);
  const hashedKasir  = await bcrypt.hash('kasir123', 10);
  const hashedKasir2 = await bcrypt.hash('kasir456', 10);

  const users = [
    { username: 'owner',  name: 'Owner Utama',  password: hashedOwner,  role: 'OWNER' },
    { username: 'admin',  name: 'Admin Toko',   password: hashedAdmin,  role: 'ADMIN' },
    { username: 'kasir1', name: 'Kasir Satu',   password: hashedKasir,  role: 'KASIR' },
    { username: 'kasir2', name: 'Kasir Dua',    password: hashedKasir2, role: 'KASIR' },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { username: user.username },
      update: {},
      create: user,
    });
  }

  console.log('✅ Users created:');
  console.log('   owner  / owner123  (OWNER)');
  console.log('   admin  / admin123  (ADMIN)');
  console.log('   kasir1 / kasir123  (KASIR)');
  console.log('   kasir2 / kasir456  (KASIR)');
  console.log('\n🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
