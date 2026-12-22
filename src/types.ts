// Bentuk respons & payload mengikuti backend Storee (internal/dto + internal/inbound/http/response).

export interface WebResponse<T> {
  data: T
  paging: PageMetadata | null
  error_message: string
  error_detail: string
}

export interface PageMetadata {
  page: number
  size: number
  total_item: number
  total_page: number
}

export interface CursorPage<T> {
  items: T[]
  next_cursor: string
  has_more: boolean
}

export interface VariantOption {
  name: string
  value: string
}

export interface User {
  id: number
  username: string
  name: string
  avatar_url: string
  bio: string
  email: string
  email_verified_at: string | null
  created_at: string
  updated_at: string
}

export interface LoginResult {
  id: number
  username: string
  name: string
  avatar_url: string
  token: string
  created_at: string
  updated_at: string
}

export interface RegisterPayload {
  username: string
  password: string
  name: string
  email: string
}

export interface UpdateUserPayload {
  name?: string
  bio?: string
  avatar_url?: string
  password?: string
  current_password?: string
}

export interface Category {
  id: number
  name: string
  slug: string
  parent_id: number | null
  children: Category[] | null
  created_at: string
  updated_at: string
}

export interface ProductVariant {
  id: number
  product_id: number
  sku: string
  price: number
  flash_sale_price: number | null
  flash_available: number
  stock: number
  options: VariantOption[] | null
  created_at: string
  updated_at: string
}

export interface Product {
  id: number
  name: string
  slug: string
  description: string
  category_id: number
  status: 'draft' | 'active' | string
  price: number | null
  average_rating: number
  review_count: number
  variants: ProductVariant[] | null
  images: string[] | null
  created_at: string
  updated_at: string
}

export interface ProductInput {
  name: string
  slug: string
  description: string
  category_id: number
  status: 'draft' | 'active'
  images: string[]
}

export interface SearchProductsResult {
  items: Product[]
  total: number
  limit: number
  offset: number
}

export interface Address {
  id: number
  user_id: number
  recipient_name: string
  phone: string
  label: string
  province: string
  city: string
  district: string
  postal_code: string
  detail: string
  is_default: boolean
  created_at: string
  updated_at: string
}

export interface AddressInput {
  recipient_name: string
  phone: string
  label: 'home' | 'office' | 'other'
  province: string
  city: string
  district: string
  postal_code: string
  detail: string
  is_default: boolean
}

export interface CartItem {
  id: number
  cart_id: number
  variant_id: number
  quantity: number
  product_id: number
  product_name: string
  variant_sku: string
  price: number
  flash_sale_price: number | null
  flash_available: number
  stock: number
  image_url: string
  options: VariantOption[] | null
  subtotal: number
  created_at: string
  updated_at: string
}

export interface Cart {
  id: number
  user_id: number
  items: CartItem[] | null
  total: number
  created_at: string
  updated_at: string
}

export interface CartPreview {
  subtotal: number
  discount_amount: number
  total: number
}

export interface Voucher {
  id: number
  code: string
  discount_type: 'amount' | 'percent' | string
  discount_value: number
  min_spend: number
  usage_limit: number
  used_count: number
  expires_at: string
  created_at: string
  updated_at: string
}

export interface VoucherInput {
  code: string
  discount_type: 'amount' | 'percent'
  discount_value: number
  min_spend: number
  usage_limit: number
  expires_at: string
}

export interface OrderItem {
  id: number
  order_id: number
  variant_id: number
  product_id: number
  product_name: string
  variant_sku: string
  unit_price: number
  quantity: number
  flash_sale_price: number | null
  regular_quantity: number
  flash_quantity: number
  subtotal: number
  options: VariantOption[] | null
  created_at: string
  updated_at: string
}

export type OrderStatus = 'pending_payment' | 'paid' | 'cancelled' | 'shipped' | 'completed' | string

export interface Order {
  id: number
  user_id: number
  address_id: number
  status: OrderStatus
  total: number
  subtotal: number
  voucher_id: number | null
  voucher_code: string
  discount_amount: number
  expires_at: string
  items: OrderItem[] | null
  created_at: string
  updated_at: string
}

export interface Payment {
  id: number
  order_id: number
  user_id: number
  method: string
  status: string
  amount: number
  token: string
  payment_url: string
  paid_at: string | null
  created_at: string
  updated_at: string
}

export interface Shipment {
  id: number
  order_id: number
  courier: string
  service: string
  tracking_number: string
  status: string
  shipped_at: string | null
  delivered_at: string | null
  created_at: string
  updated_at: string
}

export interface ShipmentInput {
  courier: string
  service: string
  tracking_number: string
}

export interface WishlistItem {
  id: number
  user_id: number
  product_id: number
  product: Product | null
  created_at: string
  updated_at: string
}

export interface FlashSaleVariant {
  id: number
  flash_sale_id: number
  variant_id: number
  flash_price: number
  flash_stock: number
  flash_used: number
}

export interface FlashSale {
  id: number
  name: string
  starts_at: string
  ends_at: string
  variants: FlashSaleVariant[] | null
  created_at: string
  updated_at: string
}

export interface Review {
  id: number
  product_id: number
  user_id: number
  rating: number
  review_text: string
  created_at: string
  updated_at: string
}

export interface ReviewSummary {
  product_id: number
  average_rating: number
  review_count: number
}

export interface Notification {
  id: number
  user_id: number
  order_id: number
  type: string
  title: string
  message: string
  read_at: string | null
  created_at: string
  updated_at: string
}

export interface NotificationPage extends CursorPage<Notification> {
  unread_count: number
}

export interface SellerPublicUser {
  id: number
  username: string
  name: string
  avatar_url: string
  bio: string
  created_at: string
  updated_at: string
}

export interface FollowStatus {
  following: boolean
  follower_id: number
  following_id: number
}
