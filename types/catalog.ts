export interface Product {
  id: string;
  name: string;
  description: string;
  image: string;
}

export interface Category {
  id: string;
  title: string;
  description: string;
  products: Product[];
}

export interface Catalog {
  lastUpdated: string;
  categories: Category[];
}

