import "server-only";

import {
  cert,
  getApp,
  getApps,
  initializeApp,
  type App,
} from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getStorage, type Storage } from "firebase-admin/storage";
import { z } from "zod";
import { FirebaseConfigurationError } from "@/lib/firebase/config";

const ADMIN_APP_NAME = "spiral-world-journal-admin";

const firebaseAdminEnvSchema = z.object({
  projectId: z.string().min(1, "FIREBASE_ADMIN_PROJECT_ID is required"),
  clientEmail: z
    .string()
    .email("FIREBASE_ADMIN_CLIENT_EMAIL must be a valid service account email"),
  privateKey: z
    .string()
    .min(1, "FIREBASE_ADMIN_PRIVATE_KEY is required")
    .refine(
      (value) => value.includes("BEGIN PRIVATE KEY"),
      "FIREBASE_ADMIN_PRIVATE_KEY must be a valid PEM private key"
    ),
});

export type FirebaseAdminStatus = {
  configured: boolean;
  missingKeys: string[];
  error?: string;
};

function readRawAdminEnv() {
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID?.trim() ?? "";
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim() ?? "";
  const rawPrivateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.trim() ?? "";
  const privateKey = rawPrivateKey.replace(/\\n/g, "\n");
  const storageBucket =
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() ?? "";

  return {
    projectId,
    clientEmail,
    privateKey,
    storageBucket,
  };
}

export function getFirebaseAdminStatus(): FirebaseAdminStatus {
  const raw = readRawAdminEnv();
  const missingKeys: string[] = [];

  if (!raw.projectId) missingKeys.push("FIREBASE_ADMIN_PROJECT_ID");
  if (!raw.clientEmail) missingKeys.push("FIREBASE_ADMIN_CLIENT_EMAIL");
  if (!raw.privateKey) missingKeys.push("FIREBASE_ADMIN_PRIVATE_KEY");

  if (missingKeys.length > 0) {
    return {
      configured: false,
      missingKeys,
      error: `Firebase Admin configuration is missing: ${missingKeys.join(", ")}.`,
    };
  }

  const publicProjectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  if (publicProjectId && publicProjectId !== raw.projectId) {
    return {
      configured: false,
      missingKeys: [],
      error: `Firebase project mismatch: FIREBASE_ADMIN_PROJECT_ID ("${raw.projectId}") does not match NEXT_PUBLIC_FIREBASE_PROJECT_ID ("${publicProjectId}").`,
    };
  }

  const parsed = firebaseAdminEnvSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      configured: false,
      missingKeys: [],
      error: parsed.error.issues.map((issue) => issue.message).join(" "),
    };
  }

  return {
    configured: true,
    missingKeys: [],
  };
}

export function isFirebaseAdminConfigured(): boolean {
  return getFirebaseAdminStatus().configured;
}

export function getFirebaseAdminApp(): App {
  const existing = getApps().find((app) => app.name === ADMIN_APP_NAME);
  if (existing) {
    return existing;
  }

  const status = getFirebaseAdminStatus();
  if (!status.configured) {
    throw new FirebaseConfigurationError(
      status.error ?? "Firebase Admin SDK is not configured.",
      status.missingKeys
    );
  }

  const raw = readRawAdminEnv();

  return initializeApp(
    {
      credential: cert({
        projectId: raw.projectId,
        clientEmail: raw.clientEmail,
        privateKey: raw.privateKey,
      }),
      projectId: raw.projectId,
      ...(raw.storageBucket ? { storageBucket: raw.storageBucket } : {}),
    },
    ADMIN_APP_NAME
  );
}

export function getAdminFirestore(): Firestore {
  const existing = getApps().find((app) => app.name === ADMIN_APP_NAME);
  return getFirestore(existing ? getApp(ADMIN_APP_NAME) : getFirebaseAdminApp());
}

export function getAdminAuth(): Auth {
  return getAuth(getFirebaseAdminApp());
}

export function getAdminStorage(): Storage {
  return getStorage(getFirebaseAdminApp());
}
