import "server-only";

import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { z } from "zod";
import { jobFunctions } from "./account-fields";
import { authUserCollection } from "./auth-collections";
import { hasAuthEmailSender, queueAuthEmail } from "./auth-email";
import { getMongoClient } from "./mongodb";

const signup = z.object({
  firstName: z.string().trim().min(1, "Enter your first name.").max(80),
  lastName: z.string().trim().min(1, "Enter your last name.").max(80),
  email: z.email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters for your password.").max(128),
  passwordConfirmation: z.string().max(128),
  company: z.string().trim().max(160).optional(),
  jobFunction: z.union([z.enum(jobFunctions), z.literal("")]).optional(),
}).refine(({ password, passwordConfirmation }) => password === passwordConfirmation, {
  message: "Passwords do not match.",
  path: ["passwordConfirmation"],
});

function createAuth(client: NonNullable<ReturnType<typeof getMongoClient>>, secret: string, baseURL: string) {
  return betterAuth({
    appName: "MarketPilot AI",
    baseURL,
    secret,
    database: mongodbAdapter(client.db()),
    logger: { disabled: true },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      resetPasswordTokenExpiresIn: 3600,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, token }) => queueAuthEmail("reset", user.email, token, baseURL),
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: false,
      expiresIn: 3600,
      sendVerificationEmail: async ({ user, token }) => queueAuthEmail("verification", user.email, token, baseURL),
    },
    session: { modelName: "marketpilot_session", cookieCache: { enabled: false } },
    account: { modelName: "marketpilot_account" },
    verification: { modelName: "marketpilot_verification", storeIdentifier: "hashed" },
    user: {
      modelName: authUserCollection,
      additionalFields: {
        firstName: { type: "string", required: true },
        lastName: { type: "string", required: true },
        company: { type: "string", required: false },
        jobFunction: { type: [...jobFunctions], required: false },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (context) => {
        if (["/sign-up/email", "/send-verification-email", "/request-password-reset"].includes(context.path) && !hasAuthEmailSender()) {
          throw new APIError("SERVICE_UNAVAILABLE", { message: "Email delivery is unavailable right now. Try again later." });
        }
        if (context.path !== "/sign-up/email") return;
        const parsed = signup.safeParse(context.body);
        if (!parsed.success) {
          throw new APIError("BAD_REQUEST", { message: parsed.error.issues[0]?.message || "Check your sign-up details." });
        }

        const { firstName, lastName, email, password, company, jobFunction } = parsed.data;
        delete context.body.passwordConfirmation;
        return {
          context: {
            body: {
              name: `${firstName} ${lastName}`,
              firstName,
              lastName,
              email,
              password,
              company: company || undefined,
              jobFunction: jobFunction || undefined,
            },
          },
        };
      }),
    },
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  if (auth) return auth;
  const secret = process.env.BETTER_AUTH_SECRET?.trim();
  const baseURL = process.env.BETTER_AUTH_URL?.trim();
  if (!secret || secret.length < 32 || !baseURL) return null;
  const client = getMongoClient();
  if (!client) return null;

  auth = createAuth(client, secret, baseURL);
  return auth;
}
