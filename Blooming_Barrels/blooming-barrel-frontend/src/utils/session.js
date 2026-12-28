import { getCurrentUser } from './api';

/** The signed-in user as the server sees them, or null. */
export async function fetchSessionUser() {
  const { user } = await getCurrentUser();
  return user ?? null;
}
