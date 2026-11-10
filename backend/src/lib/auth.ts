import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { env } from "../config/env";
import { getDb } from "../db/mongo";

export const auth = betterAuth({
  baseURL: env.betterAuthUrl,
  secret: env.betterAuthSecret,
  trustedOrigins: [env.webOrigin],
  database: mongodbAdapter(getDb()),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      studentNumber: {
        type: "string",
        required: false,
      },
      role: {
        type: "string",
        required: true,
        defaultValue: "student",
        input: false,
      },
      courseId: {
        type: "string",
        required: false,
      },
      curricularYear: {
        type: "number",
        required: false,
      },
      isWorkingStudent: {
        type: "boolean",
        required: false,
        defaultValue: false,
      },
      onboardingCompleted: {
        type: "boolean",
        required: false,
        defaultValue: false,
      },
      acceptedTermsAt: {
        type: "date",
        required: false,
      },
    },
  },
});

export type AuthSession = typeof auth.$Infer.Session;
