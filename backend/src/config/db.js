/**
 * Single shared Prisma client instance.
 * All database access goes through Prisma's parameterized query builder -
 * no raw string-concatenated SQL is used anywhere in this project.
 */
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient({
  log:
    process.env.NODE_ENV === "development"
      ? ["warn", "error"]
      : ["error"],
});

module.exports = prisma;
