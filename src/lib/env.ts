export const env = {
  DATABASE_URL: process.env.DATABASE_URL || "postgresql://postgres:password@localhost:5432/ecoscope_db?schema=public",
  JWT_SECRET: process.env.JWT_SECRET || "your-super-secret-jwt-key-change-this-in-production",
  NEXTAUTH_URL: process.env.NEXTAUTH_URL || "http://localhost:3000",
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET || "your-nextauth-secret-key",
};
