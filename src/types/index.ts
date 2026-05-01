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
  createdAt: string;
  exitToken: string;
  exitVerifiedAt?: string | null;
  exitStatus: "active" | "verified";
  items: Array<{
    productId: string;
    code: string;
    name: string;
    price: number;
    quantity: number;
  }>;
};

export type LoginRole = "shopper" | "guard" | "admin";
