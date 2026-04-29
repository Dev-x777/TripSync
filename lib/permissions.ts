export const ROLE_ORDER = ["USER", "ADMIN"] as const;
export type TripSyncRole = (typeof ROLE_ORDER)[number];

export function hasRole(role: string | undefined, minimumRole: TripSyncRole) {
  if (!role) {
    return false;
  }

  return ROLE_ORDER.indexOf(role as TripSyncRole) >= ROLE_ORDER.indexOf(minimumRole);
}

export function canModerateAdmin(role?: string) {
  return hasRole(role, "ADMIN");
}

export function getDefaultRouteForRole(role?: string) {
  if (role === "ADMIN") {
    return "/admin";
  }

  return "/explore";
}

export function getDashboardLabelForRole(role?: string) {
  if (role === "ADMIN") {
    return "Admin Dashboard";
  }

  return "Explorer Hub";
}

