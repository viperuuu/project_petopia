import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const loginCall = async (email, password) => {
  const response = await api.post('/users/login', { email, password });
  return response.data;
};

export const registerCall = async (userData) => {
  const response = await api.post('/users/register', userData);
  return response.data;
};

// --- User API ---
export const getUsers = async (token) => {
  const response = await api.get('/users', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return response.data;
};

export const getUserProfile = async (token) => {
  const response = await api.get('/users/profile', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const updateUserProfile = async (profileData, token) => {
  const response = await api.put('/users/profile', profileData, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const getStoreProfile = async (storeId) => {
  const response = await api.get(`/users/store/${storeId}`);
  return response.data;
};

// --- Product API ---
export const getProducts = async () => {
  const response = await api.get('/products');
  return response.data;
};

export const createProduct = async (productData, token) => {
  const response = await api.post('/products', productData, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return response.data;
};

export const updateProduct = async (id, productData, token) => {
  const response = await api.put(`/products/${id}`, productData, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return response.data;
};

export const deleteProduct = async (id, token) => {
  const response = await api.delete(`/products/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return response.data;
};

export const uploadProductImage = async (formData) => {
  const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const response = await axios.post(`${baseURL}/upload`, formData);
  return response.data.image;
};

// --- Category API ---
export const getCategories = async () => {
  const response = await api.get('/categories');
  return response.data;
};

export const createCategory = async (categoryData, token) => {
  const response = await api.post('/categories', categoryData, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return response.data;
};

export const deleteCategory = async (id, token) => {
  const response = await api.delete(`/categories/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return response.data;
};

// --- Order API ---
export const createOrder = async (orderData, token) => {
  const response = await api.post('/orders', orderData, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const getOrders = async (token) => {
  const response = await api.get('/orders', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const getMyOrders = async (token) => {
  const response = await api.get('/orders/myorders', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const updateOrderStatus = async (id, token) => {
  const response = await api.put(`/orders/${id}/deliver`, {}, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

// --- Adoption API ---
export const getAdoptions = async () => {
  const response = await api.get('/adoptions');
  return response.data;
};

export const createAdoption = async (adoptionData, token) => {
  const response = await api.post('/adoptions', adoptionData, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const updateAdoption = async (id, adoptionData, token) => {
  const response = await api.put(`/adoptions/${id}`, adoptionData, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const deleteAdoption = async (id, token) => {
  const response = await api.delete(`/adoptions/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

// --- Promo API ---
export const getPromos = async () => {
  const response = await api.get('/promos');
  return response.data;
};

export const createPromo = async (promoData, token) => {
  const response = await api.post('/promos', promoData, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const updatePromo = async (id, promoData, token) => {
  const response = await api.put(`/promos/${id}`, promoData, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const deletePromo = async (id, token) => {
  const response = await api.delete(`/promos/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

// --- Seller Application API ---
export const applySeller = async (sellerData, token) => {
  const response = await api.post('/users/apply-seller', sellerData, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const getSellerRequests = async (token) => {
  const response = await api.get('/users/seller-requests', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const updateSellerStatus = async (id, status, token) => {
  const response = await api.put(`/users/${id}/seller-status`, { status }, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

// --- Dashboard API ---
export const getDashboardStats = async (token) => {
  const response = await api.get('/dashboard', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

// --- Chat API ---
export const getOrCreateProductRoom = async (productId, token) => {
  const response = await api.post('/chat/product', { productId }, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const getOrCreateOrderRoom = async (orderId, token) => {
  const response = await api.post('/chat/order', { orderId }, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const getUserRooms = async (token) => {
  const response = await api.get('/chat/rooms', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const getRoomMessages = async (roomId, token) => {
  const response = await api.get(`/chat/${roomId}/messages`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const getUnreadCount = async (token) => {
  const response = await api.get('/chat/unread', {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data.count;
};

export const markRoomAsRead = async (roomId, token) => {
  const response = await api.put(`/chat/${roomId}/read`, {}, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const sendMessage = async (roomId, content, token) => {
  const response = await api.post('/chat/message', { roomId, content }, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export default api;
