export enum OrderStatus {
  PENDING = 'PENDING',
  READY = 'READY',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export interface Variant {
  id: string;
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number; // Base price or single price
  type: 'VEG' | 'NON-VEG' | 'EGG';
  variants?: Variant[];
}

export interface Charge {
  id: string;
  name: string;
  type: 'PERCENT' | 'FIXED';
  value: number;
}

export interface CartItem extends MenuItem {
  quantity: number;
  selectedVariant?: Variant;
}

export interface Order {
  id: string;
  displayId: string;
  items: CartItem[];
  subtotal: number;
  chargesSnapshot?: Charge[];
  total: number;
  status: OrderStatus;
  timestamp: number;
  customerName?: string;
  tableNumber?: string;
}

export type ViewState = 'POS' | 'KITCHEN' | 'STATS' | 'MENU_ADMIN';
