export type Product = {
  id: number;
  name: string;
  brand: string;
  category: string;
  price: number;
  oldPrice?: number;
  discount?: number;
  rating: number;
  reviews: number;
  sizes: string[];
  colors: string[];
  tags: string[];
  desc: string;
  features: string[];
  imgs: string[];
};

export type CartItem = {
  productId: number;
  size: string;
  quantity: number;
  price: number;
};

export type WishlistItem = {
  productId: number;
};

export type CheckoutData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  paymentMethod: 'cod' | 'upi' | 'card' | 'nb';
};

export type Merchant = {
  id: string;
  email: string;
  shopName: string;
  ownerName: string;
  phone: string;
  description?: string;
  logo?: string;
  address?: string;
  createdAt: string;
};

export type MerchantProduct = Product & {
  merchantId: string;
  stock: number;
  createdAt: string;
  updatedAt: string;
};

export type Order = {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  items: CartItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
  shippingAddress: CheckoutData;
  notes?: string;
};

export type ProductReview = {
  id: string;
  productId: number;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type MerchantMessage = {
  id: string;
  merchantId: string;
  userId: string;
  userName: string;
  userEmail: string;
  productId?: number;
  productName?: string;
  subject: string;
  message: string;
  replies: Array<{
    id: string;
    sender: 'merchant' | 'user';
    message: string;
    createdAt: string;
  }>;
  createdAt: string;
  status: 'open' | 'replied' | 'closed';
};
