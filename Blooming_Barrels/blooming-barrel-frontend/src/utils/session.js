// Utility to check session-based login status
export async function fetchSessionUser() {
  try {
    const res = await fetch('/api/user', {
      method: 'GET',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.data) return data.data;
    return null;
  } catch (e) {
    return null;
  }
}
