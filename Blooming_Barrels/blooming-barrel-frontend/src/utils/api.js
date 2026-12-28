import { getStoredToken } from './jwt';

// Set VITE_API_URL to point the site at a different backend.
export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';
export const OFFLINE_MESSAGE = import.meta.env.DEV
  ? `The backend at ${API_BASE_URL} is not answering. Start it, then try again.`
  : 'We could not reach Blooming Barrels. Check your connection, then try again.';

const readJson = async (response) => {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('The server sent a reply this page could not read.');
  }
};

/** Calls the backend. Throws an Error carrying `status`, or `offline` when the server cannot be reached. */
export const apiCall = async (endpoint, { headers, ...options } = {}) => {
  const token = getStoredToken();
  const isForm = options.body instanceof FormData;
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      credentials: 'include',
      ...options,
      headers: {
        ...(isForm ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });
  } catch {
    throw Object.assign(new Error(OFFLINE_MESSAGE), { offline: true });
  }
  const data = await readJson(response);
  if (!response.ok || data?.success === false) {
    const message = data?.error || data?.message || `Request failed (${response.status})`;
    throw Object.assign(new Error(message), { status: response.status });
  }
  return data;
};

// Turns a call into { success, ...picked } or { success: false, error, status, offline }.
export const attempt = async (request, pick = () => ({})) => {
  try {
    return { success: true, ...pick(await request()) };
  } catch (error) {
    return { success: false, error: error.message, status: error.status, offline: Boolean(error.offline) };
  }
};
export const send = (method, body) => ({ method, body: JSON.stringify(body) });
const pickData = (data) => ({ data: data.data });

/* ---------- Products ---------- */
export const getProducts = (page = 1, limit = 10) =>
  attempt(() => apiCall(`/api/products?page=${page}&limit=${limit}`), (d) => ({ products: d.products || [], totalPages: d.totalPages || 1 }));
export const getProduct = (id) => attempt(() => apiCall(`/api/products/${id}`), (d) => ({ product: d.product }));

/* ---------- Cart: every call returns { cart: { items } } ---------- */
const pickCart = (d) => ({ cart: { items: Array.isArray(d) ? d : d.items || [] } });
export const getCart = () => attempt(() => apiCall('/api/cart'), pickCart);
export const addToCart = (product_id, quantity = 1) =>
  attempt(() => apiCall('/api/cart', send('POST', { product_id, quantity })), pickCart);
export const updateCartItem = (product_id, quantity) =>
  attempt(() => apiCall('/api/cart', send('PUT', { product_id, quantity })), pickCart);
export const removeFromCart = (product_id) =>
  attempt(() => apiCall(`/api/cart/${product_id}`, { method: 'DELETE' }), pickCart);

/* ---------- Orders ---------- */
export const placeOrder = (order) => attempt(() => apiCall('/api/checkout', send('POST', order)), (d) => ({ order_id: d.order_id, total: d.total }));
export const getOrders = (userId) => attempt(() => apiCall(`/api/users/${userId}/orders`), (d) => ({ orders: Array.isArray(d) ? d : d.orders || [] }));

/* ---------- Account ---------- */
// Pages expect role as { id, name: 'garden_expert' }.
const normaliseUser = (user) => {
  if (!user) return user;
  const name = typeof user.role === 'string' ? user.role : user.role?.name || user.role_name || 'user';
  const role = { id: user.role?.id ?? user.role_id, name: name.toLowerCase().replace(/\s+/g, '_') };
  return { ...user, role, role_name: user.role_name || name };
};
const pickSession = (d) => {
  if (!d.token) throw new Error('The server signed you in without a token. Try again.');
  return { user: normaliseUser(d.user), token: d.token };
};
export const login = (email, password) => attempt(() => apiCall('/auth/login', send('POST', { email, password })), pickSession);
export const register = (userData) => attempt(() => apiCall('/auth/register', send('POST', userData)), pickSession);
export const logout = () => attempt(() => apiCall('/auth/logout', { method: 'POST' }), () => ({}));
export const getCurrentUser = () => attempt(() => apiCall('/api/user'), (d) => ({ user: normaliseUser(d.user) }));
export const updateOwnProfile = (userData) => attempt(() => apiCall('/api/user', send('PUT', userData)), (d) => ({ user: normaliseUser(d.user) }));
export const changePassword = (old_password, new_password) =>
  attempt(() => apiCall('/api/user/password', send('PUT', { old_password, new_password })), () => ({}));

/* ---------- Articles ---------- */
export const getArticles = () => attempt(() => apiCall('/api/articles'), (d) => ({ articles: Array.isArray(d) ? d : d.articles || [] }));
export const getArticle = (id) => attempt(() => apiCall(`/api/articles/${id}`), (d) => ({ article: d.article || d }));
export const getArticleCategories = () =>
  attempt(() => apiCall('/api/article_categories'), (d) => ({ categories: Array.isArray(d) ? d : d.categories || [] }));
export const getComments = (articleId) =>
  attempt(() => apiCall(`/api/article/${articleId}/comments`), (d) => ({ comments: Array.isArray(d) ? d : d.comments || [] }));
export const addComment = (articleId, content, parent_id = null) =>
  attempt(() => apiCall(`/api/article/${articleId}/comments`, send('POST', { article_id: articleId, content, parent_id })), (d) => ({ comment: d.comment || d }));

/* ---------- Admin ---------- */
export const getAdminStats = () => attempt(() => apiCall('/admin/stats'), pickData);
export const getRecentActivity = () => attempt(() => apiCall('/admin/activity'), pickData);
export const getUsers = ({ page = 1, perPage = 10, search = '' } = {}) =>
  attempt(() => apiCall(`/admin/users?${new URLSearchParams({ page, limit: perPage, search })}`), pickData);
export const createUser = (userData) => attempt(() => apiCall('/admin/users', send('POST', userData)), pickData);
export const updateUser = (id, userData) => attempt(() => apiCall(`/admin/user/${id}`, send('PUT', userData)), pickData);
export const deleteUser = (id) => attempt(() => apiCall(`/admin/user/${id}`, { method: 'DELETE' }), pickData);
export const getRoles = () => attempt(() => apiCall('/admin/roles'), pickData);
export const getPermissions = () => attempt(() => apiCall('/admin/permissions'), pickData);
export const createRole = (roleData) => attempt(() => apiCall('/admin/roles', send('POST', roleData)), pickData);
export const updateRole = (id, roleData) => attempt(() => apiCall(`/admin/roles/${id}`, send('PUT', roleData)), pickData);
export const deleteRole = (id) => attempt(() => apiCall(`/admin/roles/${id}`, { method: 'DELETE' }), pickData);

/* ---------- Garden design ---------- */
export const getDesignTemplates = () => attempt(() => apiCall('/api/design-templates'), (d) => ({ templates: d.templates || [] }));
export const uploadGardenPhoto = (formData) => attempt(() => apiCall('/api/design-ai/upload', { method: 'POST', body: formData }), (d) => ({ upload: d.upload }));
export const getAiTemplateSuggestions = (notes = '', uploadId = '') => {
  const params = new URLSearchParams();
  if (notes) params.set('notes', notes);
  if (uploadId) params.set('upload_id', uploadId);
  return attempt(() => apiCall(`/api/design-ai/suggest?${params}`), (d) => ({ templates: d.templates || [] }));
};
export const bookService = (request) => attempt(() => apiCall('/api/booking', send('POST', request)), (d) => ({ request_id: d.request_id ?? d.id }));
