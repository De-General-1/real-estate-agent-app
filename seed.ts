import "dotenv/config";
import { db } from "./server/db";
import { users } from "./shared/schema";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";
import { eq } from "drizzle-orm";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function seedAdmin() {
  try {
    // Check if admin already exists
    const existingAdmin = await db.select().from(users).where(eq(users.role, "admin")).limit(1);

    if (existingAdmin.length > 0) {
      console.log("Admin user already exists");
      return;
    }

    // Create admin user
    const hashedPassword = await hashPassword("admin123");
    
    await db.insert(users).values({
      name: "System Administrator",
      email: "admin@goshow.com",
      password: hashedPassword,
      role: "admin"
    });

    console.log("✅ Admin user created successfully");
    console.log("Email: admin@goshow.com");
    console.log("Password: admin123");
    console.log("⚠️  CHANGE THE PASSWORD AFTER FIRST LOGIN!");
    
  } catch (error) {
    console.error("❌ Error seeding admin:", error);
  }
}

seedAdmin().then(() => process.exit(0));