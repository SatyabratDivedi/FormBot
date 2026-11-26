import {fileURLToPath} from "node:url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import userModel from "../models/userSchema.js";

dotenv.config({
  path: ["../.env.local", "../.env"].map((file) => fileURLToPath(new URL(file, import.meta.url))),
});

try {
  await mongoose.connect(process.env.MONGO_URI);
  const users = mongoose.connection.db.collection(userModel.collection.name);
  const accounts = mongoose.connection.db.collection("account");

  const emails = new Set();
  for await (const {email} of users.find({}, {projection: {email: 1}})) {
    const normalizedEmail = email?.trim().toLowerCase();
    if (!normalizedEmail || emails.has(normalizedEmail)) {
      throw new Error("Resolve missing or duplicate normalized emails in the users collection before migrating.");
    }
    emails.add(normalizedEmail);
  }

  let migrated = 0;
  for await (const user of users.find({password: {$type: "string"}})) {
    const createdAt = user._id.getTimestamp();
    // Use the original ID in the account collection so a retry reuses the credential.
    await accounts.updateOne({_id: user._id}, {
      $setOnInsert: {
        userId: user._id,
        accountId: user._id.toHexString(),
        providerId: "credential",
        password: user.password,
        createdAt,
        updatedAt: createdAt,
      },
    }, {upsert: true});
    const result = await users.updateOne({_id: user._id, password: user.password}, {
      $set: {email: user.email.trim().toLowerCase(), emailVerified: false, createdAt, updatedAt: createdAt},
      $unset: {password: ""},
    });
    migrated += result.modifiedCount;
  }
  console.log(`Migrated ${migrated} legacy account(s).`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
