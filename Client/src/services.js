import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const loginApi = async (email, password) => {
  const res = await api.post('/auth/login', { email, password });
  return res.data;
};

export const registerApi = async (name, email, password) => {
  const res = await api.post('/auth/register', {
    name,
    email,
    password,
    role: 'user',
  });
  return res.data;
};

export const meApi = async () => {
  const res = await api.get('/auth/me');
  return res.data;
};

export const usersApi = async () => {
  const res = await api.get('/users');
  return res.data;
};

export const ticketsApi = async () => {
  const res = await api.get('/tickets');
  return res.data;
};

export const createTicketApi = async (payload) => {
  const formData = new FormData();
  formData.append('title', payload.title);
  formData.append('description', payload.description);
  if (payload.status) formData.append('status', payload.status);
  if (payload.priority) formData.append('priority', payload.priority);
  if (payload.category) formData.append('category', payload.category);
  if (payload.file) formData.append('photo', payload.file);

  const res = await api.post('/tickets', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return res.data;
};

export const updateTicketStatusApi = async (id, status) => {
  const res = await api.put(`/tickets/${id}`, { status });
  return res.data;
};

export const updateProfileApi = async (name, email) => {
  const res = await api.put('/auth/updatedetails', { name, email });
  return res.data;
};

export const updatePasswordApi = async (currentPassword, newPassword) => {
  const res = await api.put('/auth/updatepassword', { currentPassword, newPassword });
  return res.data;
};

export const toggleBlockUserApi = async (userId) => {
  const res = await api.put(`/users/${userId}/block`);
  return res.data;
};

export const registerAdminApi = async (name, email, password, adminSecret) => {
  const res = await api.post('/auth/register-admin', { name, email, password, adminSecret });
  return res.data;
};

export const addCommentApi = async (ticketId, comment) => {
  const res = await api.post(`/tickets/${ticketId}/comment`, { comment });
  return res.data;
};

export const blockUserApi = async (userId) => {
  const res = await api.put(`/users/${userId}/block-user`);
  return res.data;
};

export const unblockUserApi = async (userId) => {
  const res = await api.put(`/users/${userId}/unblock-user`);
  return res.data;
};

export const getNotificationsApi = async () => {
  const res = await api.get('/notifications');
  return res.data;
};

export const markNotificationReadApi = async (notificationId) => {
  const res = await api.put(`/notifications/${notificationId}/read`);
  return res.data;
};

export const markAllNotificationsReadApi = async () => {
  const res = await api.put('/notifications/read-all');
  return res.data;
};

export const deleteNotificationApi = async (notificationId) => {
  const res = await api.delete(`/notifications/${notificationId}`);
  return res.data;
};

export const getMessagesApi = async (ticketId) => {
  const res = await api.get(`/messages/${ticketId}`);
  return res.data;
};

export const markMessagesReadApi = async (ticketId) => {
  const res = await api.put(`/messages/${ticketId}/read`);
  return res.data;
};

export const uploadChatFileApi = async (file) => {
  console.log('📤 Preparing to upload file:', file.name, file.type, file.size);
  
  const formData = new FormData();
  formData.append('file', file);
  
  console.log('📦 FormData created, sending to /messages/upload');
  
  try {
    const res = await api.post('/messages/upload', formData, {
      headers: { 
        'Content-Type': 'multipart/form-data',
      },
    });
    console.log('✅ Upload successful:', res.data);
    return res.data;
  } catch (error) {
    console.error('❌ Upload failed:', error.response?.data || error.message);
    throw error;
  }
};

export const assignTicketApi = async (ticketId, adminId) => {
  const res = await api.put(`/tickets/${ticketId}/assign`, { assignedTo: adminId });
  return res.data;
};

export const rateTicketApi = async (ticketId, rating, feedback) => {
  const res = await api.put(`/tickets/${ticketId}/rate`, { rating, feedback });
  return res.data;
};

export const getCannedResponsesApi = async () => {
  const res = await api.get('/canned-responses');
  return res.data;
};

export const createCannedResponseApi = async (data) => {
  const res = await api.post('/canned-responses', data);
  return res.data;
};

export const updateCannedResponseApi = async (id, data) => {
  const res = await api.put(`/canned-responses/${id}`, data);
  return res.data;
};

export const deleteCannedResponseApi = async (id) => {
  const res = await api.delete(`/canned-responses/${id}`);
  return res.data;
};

export const useCannedResponseApi = async (id) => {
  const res = await api.put(`/canned-responses/${id}/use`);
  return res.data;
};

export const getDirectConversationApi = async () => {
  const res = await api.get('/direct-messages/conversation');
  return res.data;
};

export const getDirectConversationByUserApi = async (userId) => {
  const res = await api.get(`/direct-messages/user/${userId}`);
  return res.data;
};

export const getAllDirectConversationsApi = async () => {
  const res = await api.get('/direct-messages/all');
  return res.data;
};

export const sendDirectMessageApi = async (conversationId, message, fileData) => {
  const res = await api.post(`/direct-messages/${conversationId}/message`, {
    message,
    ...fileData,
  });
  return res.data;
};

export const markDirectMessagesReadApi = async (conversationId) => {
  const res = await api.put(`/direct-messages/${conversationId}/read`);
  return res.data;
};
