export type MobileProfile = { name: string; phone: string; revision: number };
export type LoginDevice = {
  login: number;
  app: "customer" | "driver";
  current: boolean;
  seen: string;
};
export type Database = {
  public: {
    Tables: Record<never, never>;
    Views: Record<never, never>;
    Functions: {
      set_directory_access: {
        Args: {
          section: DirectorySection;
          account_ref: string;
          enable_access: boolean;
        };
        Returns: boolean;
      };
      admin_access_state: {
        Args: { target_email?: string };
        Returns: AccessState;
      };
      manage_admin_access: {
        Args: {
          operation:
            "create" | "edit" | "delete" | "assign" | "suspend" | "restore";
          target: string;
          title: string;
          selected: string[];
          expected: object;
        };
        Returns: string;
      };
      admin_directory_page: {
        Args: {
          section: DirectorySection;
          search_text: string;
          page_number: number;
          start_at: string | null;
          end_before: string | null;
          member_role?: string;
        };
        Returns: DirectoryResult;
      };
      admin_directory: {
        Args: {
          section: DirectorySection;
          search_text: string;
          page_number: number;
        };
        Returns: DirectoryResult;
      };
      is_sozo_admin: { Args: Record<never, never>; Returns: boolean };
      has_admin_permission: {
        Args: { requested_permission: string };
        Returns: boolean;
      };
      my_profile_photo: { Args: Record<never, never>; Returns: string | null };
      edit_mobile_profile_photo: {
        Args: {
          full_name: string;
          phone: string;
          expected_revision: number;
          photo_base64: string;
        };
        Returns: "saved" | "conflict" | "invalid" | "denied";
      };
      edit_mobile_profile: {
        Args: { full_name: string; phone: string; expected_revision: number };
        Returns: "saved" | "conflict" | "denied" | "invalid";
      };
      mobile_access: {
        Args: {
          app_name: string;
          confirmed_name?: string;
          revoke_login?: number;
        };
        Returns: {
          status: string;
          profile?: MobileProfile;
          devices?: LoginDevice[];
        };
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
export type DirectorySection =
  "overview" | "customers" | "drivers" | "admins" | "roles";
export type AccessState = DirectoryResult & {
  owner: boolean;
  main_email?: string | null;
  member?: {
    main?: boolean;
    id: string;
    self: boolean;
    revoked: boolean;
    keys: string[];
  };
};
export type DirectoryResult = {
  allowed: string[];
  as_of: string;
  role_keys?: string[];
  missing_dates?: boolean;
  counts?: Partial<Record<DirectorySection, number>>;
  total?: number;
  rows?: {
    name: string | null;
    access_ref?: string | null;
    protected?: boolean;
    phone_end: string | null;
    status: string;
    application: string | null;
    created_at: string;
    last_seen: string | null;
    roles: string[] | null;
  }[];
  roles?: {
    key: string;
    label: string;
    members: number;
    permissions: string[];
  }[];
  permissions?: { key: string; label: string }[];
};
