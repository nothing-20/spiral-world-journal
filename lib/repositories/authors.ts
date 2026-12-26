import "server-only";

import { getAdminFirestore, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { FIRESTORE_COLLECTIONS } from "@/lib/firebase/collections";
import { mapFirestoreDocToAuthor } from "@/lib/firebase/mappers";
import type { Author } from "@/lib/types/author";

export const DEFAULT_EDITORIAL_AUTHOR: Pick<
  Author,
  "id" | "name" | "slug" | "role" | "profileImage"
> = {
  id: "editorial-team",
  name: "Spiral World Journal Editorial Team",
  slug: "editorial-team",
  role: "Editorial Desk",
  profileImage: "",
};

export async function getAuthorById(authorId: string): Promise<Author | null> {
  if (!authorId || !isFirebaseAdminConfigured()) {
    return null;
  }

  const db = getAdminFirestore();
  const snapshot = await db
    .collection(FIRESTORE_COLLECTIONS.authors)
    .doc(authorId)
    .get();

  return mapFirestoreDocToAuthor(snapshot);
}

export async function getAuthorBySlug(slug: string): Promise<Author | null> {
  if (!slug || !isFirebaseAdminConfigured()) {
    return null;
  }

  const db = getAdminFirestore();
  const snapshot = await db
    .collection(FIRESTORE_COLLECTIONS.authors)
    .where("slug", "==", slug.trim().toLowerCase())
    .limit(1)
    .get();

  if (snapshot.empty) {
    return null;
  }

  return mapFirestoreDocToAuthor(snapshot.docs[0]);
}

export async function getAuthorsByIds(
  authorIds: string[]
): Promise<Map<string, Author>> {
  const uniqueIds = Array.from(
    new Set(authorIds.map((id) => id.trim()).filter(Boolean))
  );
  const authorMap = new Map<string, Author>();

  if (uniqueIds.length === 0 || !isFirebaseAdminConfigured()) {
    return authorMap;
  }

  const db = getAdminFirestore();
  const refs = uniqueIds.map((id) =>
    db.collection(FIRESTORE_COLLECTIONS.authors).doc(id)
  );
  const snapshots = await db.getAll(...refs);

  for (const snapshot of snapshots) {
    const author = mapFirestoreDocToAuthor(snapshot);
    if (author) {
      authorMap.set(author.id, author);
    }
  }

  return authorMap;
}
