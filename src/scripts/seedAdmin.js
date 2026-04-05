const { connectDatabase } = require("../config/db");
const { User } = require("../models/User");
const { ROLES } = require("../constants/roles");

async function seedAdmin() {
  await connectDatabase();

  const email = process.env.ADMIN_EMAIL || "admin@example.com";
  const password = process.env.ADMIN_PASSWORD || "Admin@123";

  const existing = await User.findOne({ email });
  if (existing) {
    console.log("Admin already exists");
    process.exit(0);
  }

  const passwordHash = await User.hashPassword(password);
  await User.create({
    name: "Default Admin",
    email,
    passwordHash,
    role: ROLES.ADMIN,
    isActive: true,
  });

  console.log("Admin created", { email });
  process.exit(0);
}

seedAdmin().catch((error) => {
  console.error("Failed to seed admin", error);
  process.exit(1);
});
