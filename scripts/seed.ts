import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User";
import City from "../models/City";
import Place from "../models/Place";
import { fallbackCities, fallbackPlaces, fallbackUsers } from "../lib/site-data";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/tripsync";

async function seed() {
  console.log("🌱 Starting Seeding...");
  
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB.");

  // Clear existing
  await User.deleteMany({});
  await City.deleteMany({});
  await Place.deleteMany({});
  console.log("Cleared existing collections.");

  // Users
  const seededUsers = [];
  for (const u of fallbackUsers) {
    const passwordHash = await bcrypt.hash(u.role.toLowerCase() + "123", 10);
    const user = await User.create({
      name: u.name,
      email: u.email,
      passwordHash,
      role: u.role,
      contributorScore: u.contributorScore,
    });
    seededUsers.push(user);
  }
  console.log(`Seeded ${seededUsers.length} users.`);

  // Cities
  const seededCities = await City.insertMany(fallbackCities);
  console.log(`Seeded ${seededCities.length} cities.`);

  // Places
  const adminUser = seededUsers.find(u => u.role === "ADMIN") || seededUsers[0];
  const seededPlaces = await Place.insertMany(fallbackPlaces.map(p => ({
    ...p,
    submitterId: adminUser._id,
  })));
  console.log(`Seeded ${seededPlaces.length} places.`);

  console.log("✅ Seeding complete!");
  process.exit(0);
}

seed().catch(err => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
