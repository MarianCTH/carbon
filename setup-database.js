#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up AgriCarbon Backend...\n');

// Check if .env.local exists
const envPath = path.join(__dirname, '.env.local');
if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env.local file...');
  
  const envContent = `# Database
DATABASE_URL="postgresql://username:password@localhost:5432/agricarbon_db?schema=public"

# JWT Secret (change this in production!)
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production-$(Date.now())"

# Next.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret-key-$(Date.now())"
`;

  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env.local created! Please update DATABASE_URL with your PostgreSQL credentials.\n');
}

try {
  console.log('🔧 Generating Prisma client...');
  execSync('npm run db:generate', { stdio: 'inherit' });
  
  console.log('\n📊 Pushing database schema...');
  execSync('npm run db:push', { stdio: 'inherit' });
  
  console.log('\n🌱 Seeding database...');
  execSync('npm run db:seed', { stdio: 'inherit' });
  
  console.log('\n🎉 Setup completed successfully!');
  console.log('\n📋 Next steps:');
  console.log('1. Update DATABASE_URL in .env.local with your PostgreSQL credentials');
  console.log('2. Run: npm run dev');
  console.log('3. Visit: http://localhost:3000');
  console.log('\n👤 Demo users:');
  console.log('   Admin: admin@agricarbon.ro / admin123');
  console.log('   User:  demo@agricarbon.ro / user123');
  
} catch (error) {
  console.error('\n❌ Setup failed:', error.message);
  console.log('\n🔧 Manual setup required:');
  console.log('1. Install PostgreSQL and create database');
  console.log('2. Update DATABASE_URL in .env.local');
  console.log('3. Run: npm run db:generate');
  console.log('4. Run: npm run db:push');
  console.log('5. Run: npm run db:seed');
}
