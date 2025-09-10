// src/api/TasksAPI.js

export const TasksAPI = {
  list: async ({ service_request_id }) => {
    const res = await fetch(`/api/tasks?service_request_id=${service_request_id}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.data || [];
  },
};
