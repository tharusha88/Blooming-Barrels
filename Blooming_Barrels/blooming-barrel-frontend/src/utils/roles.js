/** The user's role as a plain name such as 'admin' or 'garden_expert'. */
export const roleName = (user) => {
  const raw = user?.role?.name || (typeof user?.role === 'string' ? user.role : user?.role_name) || '';
  const name = raw.toLowerCase().replace(/\s+/g, '_');
  return name === 'administrator' ? 'admin' : name;
};

/** Admins run the whole shop from one dashboard. Nobody else has one. */
export const dashboardPath = (user) => (roleName(user) === 'admin' ? '/admin' : null);
