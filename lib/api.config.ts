const envApiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim() || 'http://localhost:5000/api';
const baseWithProtocol = envApiBaseUrl.match(/^https?:\/\//i)
  ? envApiBaseUrl
  : `http://${envApiBaseUrl}`;
const normalizedBaseUrl = baseWithProtocol.replace(/\/$/, '');
export const API_BASE_URL = normalizedBaseUrl.endsWith('/api')
  ? normalizedBaseUrl
  : `${normalizedBaseUrl}/api`;

interface ApiResponse<T> {
  success?: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export async function apiCall<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // Merge existing headers
  if (typeof options.headers === 'object' && !(options.headers instanceof Headers)) {
    Object.assign(headers, options.headers as Record<string, string>);
  }

  // Add auth token if available
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('auth_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || error.message || 'API request failed');
  }

  return response.json();
}

// Auth endpoints
export async function signup(email: string, password: string, role: 'customer' | 'merchant' = 'customer') {
  return apiCall('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password, role }),
  });
}

export async function login(email: string, password: string) {
  return apiCall('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

// Product endpoints
export async function getProducts(category?: string, search?: string) {
  let url = '/products';
  const params = new URLSearchParams();
  if (category && category !== 'all') params.append('category', category);
  if (search) params.append('search', search);
  if (params.toString()) url += `?${params.toString()}`;
  return apiCall(url);
}

export async function getProductById(id: string | number) {
  return apiCall(`/products/${id}`);
}

export async function getCategories() {
  return apiCall('/categories');
}

export async function getCampaigns(active?: boolean, categoryTop?: string, category?: string, gender?: string) {
  let url = '/campaigns';
  const params = new URLSearchParams();
  if (active !== undefined) params.append('active', String(active));
  if (categoryTop) params.append('category_top', categoryTop);
  if (category) params.append('category', category);
  if (gender) params.append('gender', gender);
  if (params.toString()) url += `?${params.toString()}`;
  return apiCall(url);
}

export async function getCampaignById(id: string | number) {
  return merchantApiCall(`/campaigns/${id}`);
}

export async function getCategoryCollages() {
  try {
    const data = await apiCall('/categories/collage');
    
    // Filter collages to only include those with valid images
    if (Array.isArray(data)) {
      return data.map((collection: any) => ({
        ...collection,
        collageImages: (collection.collageImages || [])
          .filter((img: string | null | undefined) => img && img.trim())
          .slice(0, 4),
      })).filter((collection: any) => collection.collageImages.length > 0);
    }

    return data;
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('too many requests')) {
      return [];
    }
    console.error('Error fetching category collages:', error);
    return [];
  }
}

export async function merchantApiCall<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (typeof options.headers === 'object' && !(options.headers instanceof Headers)) {
    Object.assign(headers, options.headers as Record<string, string>);
  }

  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('merchant_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || error.message || 'API request failed');
  }

  return response.json();
}

export async function getMerchantCampaigns() {
  return merchantApiCall('/campaigns/merchant');
}

export async function createCampaign(data: any) {
  return merchantApiCall('/campaigns', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateCampaign(id: string, data: any) {
  return merchantApiCall(`/campaigns/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deactivateCampaign(id: string) {
  return merchantApiCall(`/campaigns/${id}`, {
    method: 'DELETE',
  });
}

export async function getMerchantCategories() {
  return merchantApiCall('/categories/merchant');
}

export async function createCategory(data: any) {
  return merchantApiCall('/categories', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function deactivateCategory(id: string) {
  return merchantApiCall(`/categories/${id}`, {
    method: 'DELETE',
  });
}

export async function createProduct(data: any) {
  return apiCall('/products', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateProduct(id: string | number, data: any) {
  return apiCall(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// Cart endpoints
export async function getCart() {
  return apiCall('/cart');
}

export async function addToCart(productId: string | number, quantity: number = 1) {
  return apiCall('/cart', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId, quantity }),
  });
}

export async function updateCartItem(productId: string | number, quantity: number) {
  return apiCall(`/cart/${productId}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  });
}

export async function removeFromCart(productId: string | number) {
  return apiCall(`/cart/${productId}`, {
    method: 'DELETE',
  });
}

// Order endpoints
export async function getOrders() {
  return apiCall('/orders');
}

export async function getOrderById(id: string | number) {
  return apiCall(`/orders/${id}`);
}

export async function createOrder(data: any) {
  return apiCall('/orders', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateOrderStatus(id: string | number, status: string) {
  return apiCall(`/orders/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
}

// Wishlist endpoints
export async function getWishlist() {
  return apiCall('/wishlist');
}

export async function addToWishlist(productId: string | number) {
  return apiCall('/wishlist', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId }),
  });
}

export async function removeFromWishlist(productId: string | number) {
  return apiCall(`/wishlist/${productId}`, {
    method: 'DELETE',
  });
}

// Upload endpoints
export async function uploadImage(file: File, token?: string) {
  const formData = new FormData();
  formData.append('file', file);

  const headers: HeadersInit = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/upload/image`, {
    method: 'POST',
    headers,
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to upload image');
  }

  return response.json();
}

export async function uploadMultipleImages(files: File[], token?: string) {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append('files', file);
  });

  const headers: HeadersInit = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/upload/images`, {
    method: 'POST',
    headers,
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to upload images');
  }

  return response.json();
}

export async function deleteImage(publicId: string, token?: string) {
  return apiCall('/upload/delete', {
    method: 'DELETE',
    body: JSON.stringify({ public_id: publicId }),
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

// User endpoints
export async function getUserProfile() {
  return apiCall('/users/profile');
}

export async function updateUserProfile(data: any) {
  return apiCall('/users/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// Merchant endpoints
export async function getMerchantDashboard() {
  return apiCall('/merchant/dashboard');
}

export async function getMerchantProducts() {
  return apiCall('/merchant/products');
}

export async function getMerchantOrders() {
  return apiCall('/merchant/orders');
}

// Notification endpoints
export async function getNotifications() {
  return apiCall('/notifications');
}

export async function markNotificationRead(id: string | number) {
  return apiCall(`/notifications/${id}/read`, {
    method: 'PATCH',
  });
}

export async function markAllNotificationsRead() {
  return apiCall('/notifications/read-all', {
    method: 'PATCH',
  });
}
