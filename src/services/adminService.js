const BASE = import.meta.env.VITE_API_BASE_URL;
const h = (token) => ({ Authorization: `Bearer ${token}` });

const parseJsonSafe = async (r) => {
  const text = await r.text();
  try {
    return JSON.parse(text);
  } catch {
    return { success: false, message: `Server error (${r.status})` };
  }
};

export const getProfile = (token) =>
  fetch(`${BASE}/api/admin/profile`, { headers: h(token) }).then(parseJsonSafe);

export const updateProfile = (token, formData) =>
  fetch(`${BASE}/api/admin/profile`, { method: "PUT", headers: h(token), body: formData }).then(parseJsonSafe);

export const changePassword = (token, body) =>
  fetch(`${BASE}/api/admin/change-password`, {
    method: "PUT",
    headers: { ...h(token), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then(parseJsonSafe);

export const sendNotification = (token, body) => {
  const isFormData = body instanceof FormData;
  const headers = isFormData ? h(token) : { ...h(token), "Content-Type": "application/json" };
  const payload = isFormData ? body : JSON.stringify(body);
  
  return fetch(`${BASE}/api/admin/send-notification`, {
    method: "POST",
    headers,
    body: payload,
  }).then(parseJsonSafe);
};

export const triggerRashiNotifications = (token) =>
  fetch(`${BASE}/api/admin/trigger-rashi-notifications`, {
    method: "POST",
    headers: { ...h(token), "Content-Type": "application/json" }
  }).then(parseJsonSafe);
