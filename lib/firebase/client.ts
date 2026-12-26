import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";
import {
  getFirebaseClientConfig,
  isFirebaseClientConfigured,
} from "@/lib/firebase/config";

export { isFirebaseClientConfigured };

export function getFirebaseClientApp(): FirebaseApp {
  if (typeof window === "undefined") {
    throw new Error(
      "Firebase client SDK must only be initialized in the browser. Use lib/firebase/admin on the server."
    );
  }

  if (getApps().length > 0) {
    return getApp();
  }

  const config = getFirebaseClientConfig();
  return initializeApp(config);
}

export function getFirebaseClientAuth(): Auth {
  return getAuth(getFirebaseClientApp());
}

export function getFirebaseClientDb(): Firestore {
  return getFirestore(getFirebaseClientApp());
}

export function getFirebaseClientStorage(): FirebaseStorage {
  return getStorage(getFirebaseClientApp());
}
