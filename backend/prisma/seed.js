/**
 * Prisma seed script.
 *
 * Creates:
 *  - 1 ADMIN user
 *  - 2 STUDENT users
 *  - 1 sample exam with 5 questions
 *
 * All passwords are hashed with bcrypt before being stored.
 * These are DEMO credentials only - documented in the README.
 */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();
const SALT_ROUNDS = 12;

async function main() {
  console.log("Seeding database...");

  const adminPasswordHash = await bcrypt.hash("Admin@12345", SALT_ROUNDS);
  const studentPasswordHash = await bcrypt.hash("Student@12345", SALT_ROUNDS);

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "System Admin",
      email: "admin@example.com",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });

  const student1 = await prisma.user.upsert({
    where: { email: "student1@example.com" },
    update: {},
    create: {
      name: "Student One",
      email: "student1@example.com",
      passwordHash: studentPasswordHash,
      role: "STUDENT",
    },
  });

  const student2 = await prisma.user.upsert({
    where: { email: "student2@example.com" },
    update: {},
    create: {
      name: "Student Two",
      email: "student2@example.com",
      passwordHash: studentPasswordHash,
      role: "STUDENT",
    },
  });

  const existingExam = await prisma.exam.findFirst({
    where: { title: "Web Application Security Basics" },
  });

  let exam = existingExam;
  if (!exam) {
    exam = await prisma.exam.create({
      data: {
        title: "Web Application Security Basics",
        description:
          "A short quiz covering fundamental web application security concepts.",
        questions: {
          create: [
            {
              questionText: "What is authentication?",
              optionA: "Verifying who a user is",
              optionB: "Deciding what a user can do",
              optionC: "Encrypting data at rest",
              optionD: "Logging user activity",
              correctOption: "A",
              marks: 2,
            },
            {
              questionText: "What is authorization?",
              optionA: "Verifying who a user is",
              optionB: "Deciding what an authenticated user is allowed to do",
              optionC: "Hashing a password",
              optionD: "Validating form input",
              correctOption: "B",
              marks: 2,
            },
            {
              questionText:
                "Which technique is used to securely hash passwords?",
              optionA: "Base64 encoding",
              optionB: "MD5",
              optionC: "bcrypt",
              optionD: "Plain text storage",
              correctOption: "C",
              marks: 2,
            },
            {
              questionText:
                "What HTTP status code represents an unauthorized (not authenticated) request?",
              optionA: "200",
              optionB: "401",
              optionC: "403",
              optionD: "500",
              correctOption: "B",
              marks: 2,
            },
            {
              questionText: "What is SQL injection?",
              optionA: "A CSS styling bug",
              optionB: "A technique to speed up SQL queries",
              optionC:
                "An attack that injects malicious SQL through untrusted input",
              optionD: "A type of database backup",
              correctOption: "C",
              marks: 2,
            },
          ],
        },
      },
    });
  }

  console.log("Seed complete.");
  console.log("----------------------------------------");
  console.log("Demo credentials (DEV/DEMO ONLY):");
  console.log(`  Admin:    ${admin.email} / Admin@12345`);
  console.log(`  Student1: ${student1.email} / Student@12345`);
  console.log(`  Student2: ${student2.email} / Student@12345`);
  console.log(`  Exam:     "${exam.title}" (id: ${exam.id})`);
  console.log("----------------------------------------");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
