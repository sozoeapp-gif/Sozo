export function permissionPlan(
  signup: boolean,
  api: number,
  location: boolean,
  notifications: boolean,
) {
  return {
    location: !location,
    notifications: signup && api >= 33 && !notifications,
  };
}
