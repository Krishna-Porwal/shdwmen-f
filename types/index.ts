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
  avg_rating?: number;
  review_count?: number;
  tags?: string | string[];
  colors?: string[];
  sizes?: string[];
  subcategory?: string;
  attributes?: Record<string, string>;
  slug?: string;
  created_at?: string;
  updated_at?: string;
  // Legacy mock properties (optional)
  brand?: string;
  oldPrice?: number;
  discount?: number;
  rating?: number;
  reviews?: number;
  desc?: string;
  features?: string[];
};

export type Category = {
  id: string;
  name: string;
  top_category?: string;
  gender?: string;
  is_active?: boolean;
};

export type Campaign = {
  id: string;
  name?: string;
  title?: string;
  headline?: string;
  offer_text?: string;
  subtitle?: string;
  button_text?: string;
  button_link?: string;
  description?: string;
  category_top?: string;
  category?: string;
  gender?: string;
  discount_percent?: number;
  discount_type?: string;
  discount_value?: number;
  banner_image?: string;
  product_ids?: string[];
  selected_categories?: string[];
  product_selection_mode?: string;
  status?: string;
  active?: boolean;
  start_date?: string;
  end_date?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
  products?: Product[];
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
  product_image?: string;
  size?: string | null;
  color?: string | null;
  snapshot?: Record<string, unknown>;
  review_id?: string;
  reviewed?: boolean;
  review_rating?: number;
  review_comment?: string;
  review_title?: string;
  review_images?: string[];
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
  // Convenience fields used across the app
  name?: string;
  fullName?: string;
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
  shippingFee?: number;
  id: string;
  merchantId?: string;
  seller_name?: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  // Added for merchant views: backend may return a customer account object and shipping details
  customerAccount?: {
    id?: string;
    name?: string;
    email?: string;
  } | null;
  shippingDetails?: Partial<CheckoutData> | null;
  items: OrderItem[];
  total_amount?: number;
  totalAmount?: number;
  status: 'pending' | 'confirmed' | 'packed' | 'dispatched' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'returned' | 'refunded';
  created_at?: string;
  createdAt?: string;
  shipping_address?: CheckoutData;
  shippingAddress?: CheckoutData;
  address_snapshot?: {
    name?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    email?: string;
  };
  order_snapshot?: Array<{
    product_id: string | number;
    name: string;
    price: number;
    image_url?: string | null;
    size?: string | null;
    color?: string | null;
    quantity: number;
  }>;
  payment_method?: string;
  payment_id?: string;
  payment_status?: string;
  estimated_delivery_date?: string;
  cancelled_at?: string;
  delivered_at?: string;
  refund_id?: string;
  refund_amount?: number;
  refund_status?: 'initiated' | 'processing' | 'completed';
  refund_initiated_at?: string;
  expected_refund_date?: string;
  refund_completed_at?: string;
  status_history?: Array<{
    id: string;
    previous_status?: string | null;
    new_status: string;
    note?: string | null;
    changed_by?: string | null;
    changed_by_role?: string | null;
    created_at: string;
  }>;
  cancelReason?: string | null;
  cancelReasonType?: string | null;
  cancelledBy?: string | null;
  notes?: string;
};

export type ProductReview = {
  id: string;
  productId: number;
  userId: string;
  userName: string;
  rating: number;
  title?: string;
  comment: string;
  reviewImages?: string[];
  isVerifiedPurchase?: boolean;
  createdAt: string;
  replies?: Array<{ id: string; message: string; createdAt?: string }>;
  helpfulCount?: number;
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

export type AppNotification = {
  id: string;
  user_id: string;
  actor_id?: string | null;
  type: string;
  title: string;
  message: string;
  entity_type?: string | null;
  entity_id?: string | null;
  is_read: boolean;
  read_at?: string | null;
  created_at: string;
};
