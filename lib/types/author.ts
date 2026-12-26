export interface Author {
  id: string;
  name: string;
  slug: string;
  bio: string;
  profileImage: string;
  role: string;
}

export type AdminRole = "editor" | "admin" | "super_admin";

export interface AdminUserRecord {
  uid: string;
  email: string;
  role: AdminRole;
  active: boolean;
  displayName?: string;
  createdAt: Date;
  updatedAt: Date;
}
