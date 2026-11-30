
import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { admin } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";

import {
  ac,
  adminRole,
  userRole,
  waiterRole,
} from "@/lib/permissions";

const databaseUrl = process.env.DATABASE_URL;
const authSecret = process.env.BETTER_AUTH_SECRET;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is missing.");
}

if (!authSecret || authSecret.length < 32) {
  throw new Error(
    "BETTER_AUTH_SECRET must be at least 32 characters."
  );
}

const pool = new Pool({
  connectionString: databaseUrl,
  max: 5,
});

export const auth = betterAuth({
  appName: "SAVORA",

  database: pool,

  secret: authSecret,

  baseURL:
    process.env.BETTER_AUTH_URL || "http://localhost:3000",

  trustedOrigins: [
    "http://localhost:3000",
    ...(process.env.BETTER_AUTH_URL
      ? [process.env.BETTER_AUTH_URL]
      : []),
  ],

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    minPasswordLength: 10,
    maxPasswordLength: 128,
  },

  plugins: [
    admin({
      defaultRole: "user",
      adminRoles: ["admin"],
      ac,
      roles: {
        admin: adminRole,
        user: userRole,
        waiter: waiterRole,
      },
    }),

    nextCookies(),
  ],
});
