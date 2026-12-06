export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage?: number;
  rating?: number;
  stock?: number;
  brand?: string;
  thumbnail: string;
  images?: string[];
}

export interface ProductList {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export interface DashboardData {
  products: Product[];
  users: Array<{ id: number; firstName: string; lastName: string; email: string; image: string }>;
  posts: Array<{ id: number; title: string; body: string; userId: number }>;
  totals: { products: number; users: number; posts: number };
}
