export type CategoryIconKey =
  | "gamepad"
  | "account"
  | "coins"
  | "sword"
  | "package"
  | "gem"
  | "shield"
  | "crown"
  | "sparkles"
  | "key"
  | "trophy"
  | "star";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: CategoryIconKey;
  iconImage?: string;
  createdAt: number;
}

export type ProductStatus = "active" | "draft";

export interface Product {
  /** ID internal untuk route dan relasi data. */
  id: string;
  /** ID produk permanen yang tampil ke pembeli, mis. "KRS-0001". */
  productId: string;
  name: string;
  slug: string;
  categoryId: string;
  price: number;
  shortDescription: string;
  description: string;
  mainImage: string;
  previewImages: string[];
  status: ProductStatus;
  createdAt: number;
  updatedAt: number;
}

export interface StoreSettings {
  storeName: string;
  description: string;
  logoUrl: string;
  heroDescription: string;
  themeColor: string;
}

export interface StoreData {
  categories: Category[];
  products: Product[];
  settings: StoreSettings;
  /** Nomor urut berikutnya untuk ID produk. Tidak pernah diperkecil. */
  nextProductSequence: number;
}

export interface CategoryInput {
  name: string;
  description: string;
  icon: CategoryIconKey;
  iconImage?: string;
}

export interface ProductInput {
  name: string;
  categoryId: string;
  price: number;
  shortDescription: string;
  description: string;
  mainImage: string;
  previewImages: string[];
  status: ProductStatus;
}
