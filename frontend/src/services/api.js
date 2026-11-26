import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_GATEWAY_URL
  ? `${import.meta.env.VITE_API_GATEWAY_URL}/api`
  : '/api';

const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 45000 // Multi-agent LLM reasoning window
});

export const authService = {
  async verifyToken(idToken, user) {
    const res = await apiClient.post('/auth/verify-token', { idToken, user });
    return res.data;
  },

  async guestLogin() {
    const res = await apiClient.post('/auth/guest-login');
    return res.data;
  },

  async getProfile(uid) {
    const res = await apiClient.get(`/auth/profile/${uid}`);
    return res.data;
  },

  async deductCredit(uid) {
    const res = await apiClient.post('/auth/deduct-credit', { uid });
    return res.data;
  }
};

export const aiService = {
  async executePrompt(prompt, userId) {
    const res = await apiClient.post('/ai/execute', { prompt, userId });
    return res.data;
  },

  async getConversations(userId) {
    const res = await apiClient.get(`/ai/conversations/${userId}`);
    return res.data;
  }
};

export const paymentService = {
  async createOrder(userId) {
    const res = await apiClient.post('/payments/create-order', { userId, amount: 49900 });
    return res.data;
  },

  async verifyPayment(payload) {
    const res = await apiClient.post('/payments/verify', payload);
    return res.data;
  }
};

export default apiClient;
