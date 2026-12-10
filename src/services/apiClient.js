const getApiBase = () => {
  if (typeof window !== 'undefined') {
    return '/api';
  }
  return process.env.BACKEND_INTERNAL_URL
    ? `${process.env.BACKEND_INTERNAL_URL}/api`
    : 'http://127.0.0.1:5000/api';
};

async function request(path, options = {}) {
  const base = getApiBase();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('turfplay_admin_token');
    if (token && options.auth) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${base}${path}`, {
    ...options,
    headers,
    cache: options.cache || 'no-store',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const apiClient = {
  getSiteContent: () => request('/content'),
  submitTrialBooking: (payload) =>
    request('/trials', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  submitEnquiry: (payload) =>
    request('/enquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getAvailability: (date, duration = 1, planId = 'team') =>
    request(`/bookings/availability?date=${encodeURIComponent(date)}&duration=${duration}&planId=${encodeURIComponent(planId)}`),
  createBookingOrder: (payload) =>
    request('/bookings/create-order', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  verifyPayment: (payload) =>
    request('/payments/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getBookingByCode: (bookingId) =>
    request(`/bookings/lookup/${encodeURIComponent(bookingId)}`),
  subscribeNewsletter: (email) =>
    request('/content/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  // Admin endpoints
  adminLogin: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  getAdminDashboard: () => request('/admin/dashboard', { auth: true }),
  getAdminTrials: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/trials${qs ? `?${qs}` : ''}`, { auth: true });
  },
  updateTrialStatus: (id, status) =>
    request(`/admin/trials/${id}/status`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ status }),
    }),
  getAdminEnquiries: () => request('/admin/enquiries', { auth: true }),
  updateEnquiryStatus: (id, status) =>
    request(`/admin/enquiries/${id}/status`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ status }),
    }),
  getAdminBookings: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/bookings${qs ? `?${qs}` : ''}`, { auth: true });
  },
  updateBookingStatus: (id, status) =>
    request(`/admin/bookings/${id}/status`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ status }),
    }),
  updateTurfConfig: (config) =>
    request('/admin/turf-config', {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(config),
    }),
  blockSlot: (payload) =>
    request('/admin/blocked-slots', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(payload),
    }),
  unblockSlot: (id) =>
    request(`/admin/blocked-slots/${id}`, {
      method: 'DELETE',
      auth: true,
    }),
  updateSiteContent: (section, data) =>
    request(`/admin/content/${section}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify({ data }),
    }),
  uploadAdminPhoto: (filename, dataUrl) =>
    request('/admin/upload', {
      method: 'POST',
      auth: true,
      body: JSON.stringify({ filename, dataUrl }),
    }),
};
