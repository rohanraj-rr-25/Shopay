export type Role = "shopper" | "guard" | "admin";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

export type ProductView = {
  _id: string;
  name: string;
  code: string;
  barcode?: string;
  price: number;
  stock: number;
  category: string;
  image?: string;
};

export type CartItem = ProductView & {
  quantity: number;
};

export type OrderView = {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  total: number;
  paymentMethod: string;
  createdAt: string;
  exitToken: string;
  exitVerifiedAt?: string | null;
  exitStatus: "active" | "verified";
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  items: Array<{
    productId: string;
    code: string;
    name: string;
    price: number;
    quantity: number;
  }>;
};

export type LoginRole = "shopper" | "guard" | "admin";
