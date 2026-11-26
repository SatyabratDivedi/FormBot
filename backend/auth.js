import {betterAuth} from "better-auth";
import {mongodbAdapter} from "@better-auth/mongo-adapter";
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
    user: {
      modelName: userModel.collection.name,
      async validateUserInfo({user, source}, ctx) {
        if (source.action !== "link-account" || source.oauth?.providerId !== "google") return;

        const googleHostsEmail = user.email?.toLowerCase().endsWith("@gmail.com") || Boolean(source.oauth.profile?.hd);
        if (!user.emailVerified || !googleHostsEmail) return {error: "account_not_linked"};

        const accounts = await ctx.context.internalAdapter.findAccounts(user.id);
        if (accounts.some(({providerId}) => providerId === "google")) return {error: "account_not_linked"};

        // End legacy sessions before transferring access to the verified Google identity.
        await ctx.context.internalAdapter.deleteUserSessions(user.id);
      },
    },
    emailAndPassword: {enabled: false},
    account: {accountLinking: {requireLocalEmailVerified: false}},
    socialProviders: GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET ? {
      google: {
        clientId: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
      },
    } : {},
  });
}
