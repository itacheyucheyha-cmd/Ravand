// نقش‌ها و قابلیت‌ها — بر اساس permissions.py سند تحویل

export type Role = "CUSTOMER" | "SECRETARY" | "EXPERT" | "MANAGER" | "ADMIN";

export const ROLE_CAPS: Record<Role, string[]> = {
  CUSTOMER: [],
  SECRETARY: [
    "requests.view_assigned", "requests.create", "requests.advance",
    "inbox.claim", "inbox.answer", "inbox.handoff",
  ],
  EXPERT: [
    "requests.view_assigned", "requests.advance", "requests.quote", "dfm.record",
    "inbox.claim", "inbox.answer", "inbox.handoff",
  ],
  MANAGER: [
    "requests.view_all", "requests.view_assigned", "requests.advance", "requests.quote",
    "requests.payment", "requests.project_status", "payments.manage",
    "inbox.claim", "inbox.answer", "inbox.handoff", "workflow.repair",
  ],
  ADMIN: ["*"],
};

export const ROLE_TITLES: Record<string, string> = {
  CUSTOMER: "مشتری",
  SECRETARY: "منشی",
  EXPERT: "کارشناس فنی",
  MANAGER: "مدیر",
  ADMIN: "مدیر سیستم",
};

export const STAFF_ROLES: Role[] = ["SECRETARY", "EXPERT", "MANAGER", "ADMIN"];

export function isStaff(role: string): boolean {
  return (STAFF_ROLES as string[]).includes(role);
}

export type SessionUser = {
  id: string;
  username: string;
  fullName: string;
  role: Role;
  email: string | null;
  mobile: string | null;
  jobTitle: string | null;
};

/** آیا کاربر قابلیت را دارد؟ (UserCapability روشن/خاموش per-user) */
export function can(
  user: Pick<SessionUser, "role"> | null,
  capability: string,
  overrides: { capability: string; mode: string }[] = [],
): boolean {
  if (!user) return false;
  const deny = overrides.find((o) => o.capability === capability && o.mode === "DENY");
  if (deny) return false;
  const grant = overrides.find((o) => o.capability === capability && o.mode === "GRANT");
  if (grant) return true;
  const caps = ROLE_CAPS[user.role] ?? [];
  return caps.includes("*") || caps.includes(capability);
}
