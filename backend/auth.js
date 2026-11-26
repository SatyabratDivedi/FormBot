import {betterAuth} from "better-auth";
import {verifyPassword} from "better-auth/crypto";
import {mongodbAdapter} from "@better-auth/mongo-adapter";
import bcrypt from "bcrypt";
import userModel from "./models/userSchema.js";

export function createAuth(connection) {
  const {
    BETTER_AUTH_URL = "http://localhost:5173",
    BETTER_AUTH_SECRET,
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    MONGO_USE_TRANSACTIONS,
  } = process.env;

  if (!BETTER_AUTH_SECRET || BETTER_AUTH_SECRET.length < 32) {
    throw new Error("Set BETTER_AUTH_SECRET to a random value of at least 32 characters.");
  }

  return betterAuth({
    baseURL: new URL(BETTER_AUTH_URL).origin,
    secret: BETTER_AUTH_SECRET,
    database: mongodbAdapter(connection.db, {
      client: MONGO_USE_TRANSACTIONS === "true" ? connection.getClient() : undefined,
    }),
    user: {modelName: userModel.collection.name},
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      password: {
        verify: ({hash, password}) => hash.startsWith("$2")
          ? bcrypt.compare(password, hash)
          : verifyPassword({hash, password}),
      },
    },
    account: {accountLinking: {disableImplicitLinking: true}},
    socialProviders: GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET ? {
      google: {
        clientId: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        disableImplicitSignUp: true,
      },
    } : {},
  });
}
