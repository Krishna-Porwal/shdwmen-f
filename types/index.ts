export type Product = {
  id: string | number;
  name: string;
  merchant_id?: string;
  merchantId?: string;
  category_top?: string;
  category: string;
  gender?: string;
  price: number;
  mrp?: number;
  description?: string;
  image_url?: string;
  imgs?: string[];
  images?: Array<{ url: string; publicId?: string; optimizedUrl?: string }>;
  status?: 'active' | 'draft' | 'out_of_stock' | 'inactive';
  is_sponsored?: boolean;
  size_stock?: { size: string; stock: number }[];
  estimated_delivery_days?: number;
  stock?: number;
  tags?: string[];
  colors?: string[];
  created_at?: string;
  updated_at?: string;
  // Legacy mock properties (optional)
  brand?: string;
  oldPrice?: number;
  discount?: number;
  rating?: number;
  reviews?: number;
  sizes?: string[];
  desc?: string;
  features?: string[];
};

export type CartItem = {
  productId: string | number;
  size: string;
  quantity: number;
  price: number;
};

export type OrderItem = {
  id?: string;
  product_id: string | number;
  productId?: string | number;
  quantity: number;
  price: number;
  product_name?: string;
};

export type WishlistItem = {
  productId: string | number;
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
  merchantId?: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  items: OrderItem[];
  total_amount?: number;
  totalAmount?: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  created_at?: string;
  createdAt?: string;
  shipping_address?: CheckoutData;
  shippingAddress?: CheckoutData;
  payment_method?: string;
  payment_id?: string;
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
