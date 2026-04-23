export type Category = 'Electronics' | 'Clothing' | 'Food' | 'Tools';
export type StockStatus = 'in-stock' | 'low-stock' | 'out-of-stock';

export interface IProduct {
  _id: string;
  name: string;
  sku: string;
  category: Category;
  price: number;
  stock: number;
  status: StockStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProductsResponse {
  data: IProduct[];
  meta: {
    total: number;
    page: number;
    limit: number;
  };
}

// SKU is omitted — it's generated server-side
export type CreateProductDTO = {
  name: string;
  category: Category;
  price: number;
  stock: number;
};

export type UpdateProductDTO = Partial<CreateProductDTO>;

export type PriceAdjustDTO = {
  type: 'flat' | 'percent';
  value: number;
};
