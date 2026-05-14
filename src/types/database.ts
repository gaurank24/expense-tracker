export type Status = "active" | "inactive";

export type Profile = {
  id: string;
  auth_user_id: string;
  full_name: string;
  email: string;
  role_id: string | null;
  status: Status;
  created_at: string;
};

export type Role = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
};

export type Permission = {
  id: string;
  name: string;
  slug: string;
  module: string;
  created_at: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  status: Status;
  description: string | null;
  created_at: string;
  updated_at: string;
};

export type Subcategory = {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  status: Status;
  description: string | null;
  created_at: string;
  updated_at: string;
  category?: Pick<Category, "id" | "name" | "slug">;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Omit<Profile, "id" | "auth_user_id" | "created_at">>;
        Relationships: [];
      };
      roles: {
        Row: Role;
        Insert: Omit<Role, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Omit<Role, "id" | "created_at">>;
        Relationships: [];
      };
      permissions: {
        Row: Permission;
        Insert: Omit<Permission, "id" | "created_at"> & { id?: string; created_at?: string };
        Update: Partial<Omit<Permission, "id" | "created_at">>;
        Relationships: [];
      };
      role_permissions: {
        Row: { id: string; role_id: string; permission_id: string };
        Insert: { id?: string; role_id: string; permission_id: string };
        Update: { role_id?: string; permission_id?: string };
        Relationships: [];
      };
      categories: {
        Row: Category;
        Insert: Omit<Category, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<Category, "id" | "created_at" | "updated_at">>;
        Relationships: [];
      };
      subcategories: {
        Row: Subcategory;
        Insert: Omit<Subcategory, "id" | "created_at" | "updated_at" | "category"> & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Omit<Subcategory, "id" | "created_at" | "updated_at" | "category">>;
        Relationships: [];
      };
    };
    Functions: {
      current_user_permissions: { Args: Record<PropertyKey, never>; Returns: string[] };
      has_permission: { Args: { permission_slug: string }; Returns: boolean };
      is_super_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
    };
    Views: Record<PropertyKey, never>;
    Enums: Record<PropertyKey, never>;
    CompositeTypes: Record<PropertyKey, never>;
  };
};
