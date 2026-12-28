import { API_BASE_URL, apiCall, attempt, OFFLINE_MESSAGE, send } from '../utils/api';
import { getStoredToken } from '../utils/jwt';

const listOf = (data) => (Array.isArray(data) ? data : data.data || data.articles || []);
const pickRows = (data) => ({ rows: listOf(data) });
const pickData = (data) => ({ data: data.data });
const remove = (address) => attempt(() => apiCall(address, { method: 'DELETE' }));

/* Each `save` adds something new when `id` is empty, and changes that one otherwise. */
const save = (address) => (id, values) =>
  attempt(() => apiCall(id ? `${address}/${id}` : address, send(id ? 'PUT' : 'POST', values)), pickData);

/* ---------- Pictures ---------- */
export const uploadPicture = (file) => {
  const form = new FormData();
  form.append('image', file);
  return attempt(() => apiCall('/admin/upload', { method: 'POST', body: form }), pickData);
};

/* ---------- Products ---------- */
export const getAllProducts = () => attempt(() => apiCall('/admin/products'), pickRows);
export const getProductCategories = () => attempt(() => apiCall('/admin/categories'), pickRows);
export const saveProduct = save('/admin/products');
export const deleteProduct = (id) => remove(`/admin/products/${id}`);

/* ---------- Orders and sales ---------- */
export const getAllOrders = ({ page = 1, status = '', search = '' }) =>
  attempt(() => apiCall(`/admin/orders?${new URLSearchParams({ page, status, search })}`), pickData);
export const setOrderStatus = (id, status) => attempt(() => apiCall(`/admin/orders/${id}`, send('PUT', { status })));
export const getSales = () => attempt(() => apiCall('/admin/sales'), pickData);

/* ---------- Garden layouts ---------- */
export const saveLayout = save('/admin/layouts');
export const deleteLayout = (id) => remove(`/admin/layouts/${id}`);

/* ---------- Care guides, drafts included, and what readers say about them ---------- */
export const getAllGuides = () => attempt(() => apiCall('/api/articles?all=1'), pickRows);
export const saveGuide = (id, guide) =>
  attempt(() => apiCall(id ? `/api/articles/${id}` : '/api/articles', send(id ? 'PUT' : 'POST', guide)), (d) => ({ id: id ?? d.id }));
export const publishGuide = (id) => attempt(() => apiCall(`/api/articles/${id}/publish`, { method: 'PUT' }));
export const deleteGuide = (id) => remove(`/api/articles/${id}`);
export const getAllComments = () => attempt(() => apiCall('/admin/comments'), pickRows);
export const setCommentStatus = (id, status) => attempt(() => apiCall(`/admin/comments/${id}`, send('PUT', { status })));
export const deleteComment = (id) => remove(`/admin/comments/${id}`);

/* ---------- Garden requests, and the people who do the work ---------- */
export const getServiceRequests = () => attempt(() => apiCall('/api/service-requests'), pickRows);
export const updateServiceRequest = (id, changes) => attempt(() => apiCall(`/admin/requests/${id}`, send('PUT', changes)), pickData);
export const getTeamMembers = () => attempt(() => apiCall('/api/team-members'), pickRows);
export const assignTask = (service_request_id, team_member_id, payment_amount) =>
  attempt(() => apiCall('/api/assign-task', send('POST', { service_request_id, team_member_id, payment_amount })));
/** Every task, or only those of one request. */
export const getTasks = (requestId = null) =>
  attempt(() => apiCall(`/api/tasks${requestId === null ? '' : `?service_request_id=${encodeURIComponent(requestId)}`}`), pickRows);
export const updateTask = (id, changes) => attempt(() => apiCall(`/admin/tasks/${id}`, send('PUT', changes)), pickData);
export const approveTask = (task_id) => attempt(() => apiCall('/api/tasks/approve', send('POST', { task_id })));

/* ---------- Backup: a file, so it does not go through apiCall ---------- */
export const downloadBackup = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/backup`, { credentials: 'include', headers: { Authorization: `Bearer ${getStoredToken()}` } });
    if (!response.ok) return { success: false, error: (await response.json().catch(() => ({}))).error || `Request failed (${response.status})` };
    const file = await response.blob();
    // The last line is written once every table is in, so a file without it was cut short.
    if (!(await file.slice(-40).text()).includes('-- End of backup')) return { success: false, error: 'The file arrived incomplete. Try again.' };
    return { success: true, file };
  } catch {
    return { success: false, error: OFFLINE_MESSAGE };
  }
};
