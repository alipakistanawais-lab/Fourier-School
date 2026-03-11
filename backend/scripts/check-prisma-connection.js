#!/usr/bin/env node
const path = require('path');
const dotenv = require('dotenv');
const { PrismaClient } = require('@prisma/client');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

async function main() {
  const prisma = new PrismaClient();

  try {
    const userCount = await prisma.user.count();
    const studentCount = await prisma.student.count();
    console.log('Prisma OK');
    console.log('Users:', userCount);
    console.log('Students:', studentCount);
  } catch (error) {
    console.error('Prisma error:', error.message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();
