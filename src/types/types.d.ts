export type ProductCategory = {
  _id?: mongoose.Types.ObjectId;
  name: string;
}
export type Product = {
  _id?: string;
  name: string;
  slug: string;
  categoryId?: mongoose.Types.ObjectId;
  category: string;
  description: string;
  image: string;
  mrp: number;
  priceMinor: number;
  currency: string;
  sku: string;
  stock: number;
  featured: boolean;
};

export type CartItem = {
  _id?: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  slug: string;
  name: string;
  image: string;
  priceMinor: number;
  currency: string;
  quantity: number;
  stock: number;
};

type Cart = {
  userId: mongoose.Types.ObjectId;
  items: CartItem[];
};

export type Customer = {
  _id?: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone: string;
  emailVerified: boolean;
  passwordHash: string;
  avatar: string;
  lastUpdate: string;
  registrationDate: string;
}
