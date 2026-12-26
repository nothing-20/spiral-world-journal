import { z } from "zod";

export class FirebaseConfigurationError extends Error {
  readonly missingKeys: string[];

  constructor(message: string, missingKeys: string[] = []) {
    super(message);
    this.name = "FirebaseConfigurationError";
    this.missingKeys = missingKeys;
  }
}

const firebaseClientEnvSchema = z.object({
  apiKey: z.string().min(1, "NEXT_PUBLIC_FIREBASE_API_KEY is required"),
  authDomain: z.string().min(1, "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN is required"),
  projectId: z.string().min(1, "NEXT_PUBLIC_FIREBASE_PROJECT_ID is required"),
  storageBucket: z
    .string()
    .min(1, "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET is required"),
  messagingSenderId: z
    .string()
    .min(1, "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID is required"),
  appId: z.string().min(1, "NEXT_PUBLIC_FIREBASE_APP_ID is required"),
});

export type FirebaseClientConfig = z.infer<typeof firebaseClientEnvSchema>;

const CLIENT_ENV_MAP = {
  apiKey: "NEXT_PUBLIC_FIREBASE_API_KEY",
  authDomain: "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  projectId: "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  storageBucket: "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  messagingSenderId: "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  appId: "NEXT_PUBLIC_FIREBASE_APP_ID",
} as const;

function readRawClientEnv() {
  // Static property reads allow Next.js to inline NEXT_PUBLIC_* values in client bundles.
  return {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() ?? "",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() ?? "",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() ?? "",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() ?? "",
    messagingSenderId:
      process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? "",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim() ?? "",
  };
}

export function getFirebaseClientStatus(): {
  configured: boolean;
  missingKeys: string[];
} {
  const raw = readRawClientEnv();
  const missingKeys = (
    Object.keys(CLIENT_ENV_MAP) as Array<keyof typeof CLIENT_ENV_MAP>
  )
    .filter((key) => !raw[key])
    .map((key) => CLIENT_ENV_MAP[key]);

  return {
    configured: missingKeys.length === 0,
    missingKeys,
  };
}

export function isFirebaseClientConfigured(): boolean {
  return getFirebaseClientStatus().configured;
}

export function getFirebaseClientConfig(): FirebaseClientConfig {
  const raw = readRawClientEnv();
  const parsed = firebaseClientEnvSchema.safeParse(raw);

  if (!parsed.success) {
    const status = getFirebaseClientStatus();
    throw new FirebaseConfigurationError(
      `Firebase client configuration is incomplete. Missing environment variable(s): ${status.missingKeys.join(", ")}. Copy .env.example to .env.local and add your Firebase Web App credentials.`,
      status.missingKeys
    );
  }

  return parsed.data;
}
