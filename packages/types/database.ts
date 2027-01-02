export type MobileProfile = { name: string; phone: string; revision: number };
export type LoginDevice = {
  login: number;
  app: "customer" | "driver";
  current: boolean;
  seen: string;
};
export type MobileUpdates = {
  booking: boolean;
  payments: boolean;
  news: boolean;
};
export type MobileNotice = {
  id: string;
  title: string;
  body: string;
  created: string;
  seen: boolean;
  ticket: string | null;
};
export type MobileCase = {
  id: string;
  topic: string;
  status: string;
  updated: string;
};
export type MobileTicket = MobileCase & {
  notes: {
    id: string;
    created: string;
    staff: boolean;
    attached: boolean;
    body: string;
  }[];
};
export type CenterOperation =
  | "preferences"
  | "inbox"
  | "read"
  | "read_all"
  | "cases"
  | "detail"
  | "submit"
  | "append"
  | "photo";
export type CenterResult = {
  preferences?: MobileUpdates | null;
  notices?: MobileNotice[];
  unread?: boolean;
  cases?: MobileCase[];
  ticket?: MobileTicket;
  photo?: string;
};
export type DocumentRule = {
  id: string | null;
  name: string;
  revision: number;
  enabled: boolean;
  position: number;
  requirement: "required" | "optional" | "conditional";
  min_cc: number | null;
  sides: "single" | "front" | "back" | "both";
  formats: "images" | "pdf" | "either";
  updated_at?: string;
};
export type DocumentResult = {
  allowed: string[];
  as_of: string;
  rows: DocumentRule[];
};
export type DriverSide = "single" | "front" | "back";
export type DriverFile = { mime: string; version: string; valid: boolean };
export type DriverRule = Pick<
  DocumentRule,
  "name" | "requirement" | "min_cc" | "sides" | "formats" | "revision"
> & {
  id: string;
  files: Partial<Record<DriverSide, DriverFile>>;
};
export type FileFix = {
  id: string;
  side: DriverSide;
  version: string | null;
  reason: string;
};
export type DriverDocumentsResponse = {
  fixes?: FileFix[];
  frozen?: string[];
  rules?: DriverRule[];
  outcome?: ReviewOutcome | null;
  reason?: string | null;
  attempt?: number;
  correction?: string | null;
  locked?: string[];
  previous?: DriverRule["files"];
  error?: "changed" | "incomplete" | "replace";
  mime?: string;
  content?: string;
};
export type ReviewOutcome = "pending" | "correction" | "approved" | "rejected";
export type ReviewRow = {
  id: string;
  attempt: number;
  submitted: string;
  name: string;
  outcome: ReviewOutcome;
};
export type DocumentProgress = Pick<
  DriverRule,
  "name" | "sides" | "requirement" | "min_cc"
> & {
  needed: boolean | null;
  files: Partial<Record<DriverSide, "submitted" | "saved" | "invalid">>;
};
export type VerificationRow = {
  documents?: DocumentProgress[] | null;
  draft?: DocumentProgress[] | null;
} & (
  | (ReviewRow & { activity: string })
  | {
      id: null;
      name: string;
      attempt: null;
      submitted: null;
      activity: string;
      outcome: ReviewOutcome | "not_submitted";
    }
);
export type ExtractionData = {
  driver: {
    name: string;
    licence_number: string;
    licence_expiry: string;
    date_of_birth: string | null;
  };
  vehicle: {
    registration_number: string;
    owner_name: string;
    vehicle_type: string;
    body_type: string;
    engine_cc: number;
    payload_kg: number;
  };
  insurance: {
    registration_number: string;
    policy_number: string;
    provider: string;
    expiry_date: string;
  };
  permit: {
    permit_number: string;
    permit_type: string;
    expiry_date: string;
  } | null;
};
export type Extraction = {
  details: ExtractionData;
  revision: number;
  mine: boolean;
  owner_checked: boolean;
};
export type VerifiedDetails = {
  driver: Pick<
    ExtractionData["driver"],
    "name" | "licence_number" | "licence_expiry"
  >;
  vehicle: Omit<ExtractionData["vehicle"], "owner_name"> & {
    // Earlier approvals may still have these values.
    manufacturer: string | null;
    model: string | null;
  };
  insurance_expiry: string;
  permit_expiry: string | null;
};
export type Submission = Omit<ReviewRow, "name"> & {
  rules: DriverRule[];
  extraction?: Extraction | null;
  checked: string[];
  fixes?: FileFix[];
  correction: string | null;
  reason: string | null;
  decided: string | null;
  cc: number | null;
};
export type AccountSubmission = Pick<
  Submission,
  | "attempt"
  | "submitted"
  | "outcome"
  | "rules"
  | "decided"
  | "correction"
  | "reason"
  | "fixes"
>;
export type AccountDocuments = {
  drafts: {
    name: string;
    side: DriverSide;
    version: string;
    mime: string;
    saved: string;
  }[];
  history: AccountSubmission[];
};
export type ReviewResponse = {
  fixes?: FileFix[];
  allowed?: string[];
  as_of?: string;
  rows?: VerificationRow[];
  total?: number;
  history?: Submission[];
  extraction?: Extraction;
  ok?: boolean;
  mime?: string;
  content?: string;
};
export type Database = {
  public: {
    Tables: Record<never, never>;
    Views: Record<never, never>;
    Functions: {
      admin_driver_review: {
        Args: { operation: string; payload: object };
        Returns: ReviewResponse;
      };
      driver_verified_details: {
        Args: Record<never, never>;
        Returns: { details: VerifiedDetails | null };
      };
      driver_account_documents: {
        Args: { file_version?: string };
        Returns: AccountDocuments | { mime: string; content: string };
      };
      driver_availability: {
        Args: { operation: "status" | "online" | "offline" | "heartbeat" };
        Returns: { online: boolean; mine: boolean };
      };
      driver_documents: {
        Args: { operation: string; payload: object };
        Returns: DriverDocumentsResponse;
      };
      admin_document_rules: {
        Args: { change?: DocumentRule };
        Returns: DocumentResult;
      };
      mobile_center: {
        Args: {
          app_name: "customer" | "driver";
          operation: CenterOperation;
          payload?: object;
        };
        Returns: CenterResult;
      };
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
    online?: boolean;
    created_at: string;
    last_seen: string | null;
    roles: string[] | null;
  }[];
  roles?: {
    changed_at?: string | null;
    key: string;
    label: string;
    members: number;
    permissions: string[];
  }[];
  permissions?: { key: string; label: string }[];
};
