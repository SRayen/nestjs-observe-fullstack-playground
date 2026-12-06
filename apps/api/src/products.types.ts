export interface DummyProduct {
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

export interface DummyProductList {
  products: DummyProduct[];
  total: number;
  skip: number;
  limit: number;
}

export interface DummyUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  image: string;
  company?: { title?: string; name?: string };
}

export interface DummyUserList {
  users: DummyUser[];
  total: number;
  skip: number;
  limit: number;
}

export interface DummyPost {
  id: number;
  title: string;
  body: string;
  userId: number;
  views?: number;
}

export interface DummyPostList {
  posts: DummyPost[];
  total: number;
  skip: number;
  limit: number;
}
