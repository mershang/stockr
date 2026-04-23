import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';
import type {
  IProduct,
  ProductsResponse,
  CreateProductDTO,
  UpdateProductDTO,
  PriceAdjustDTO,
} from '../types/product';

const PRODUCTS_KEY = 'products';

interface ProductFilters {
  search?: string;
  category?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export function useProducts(filters: ProductFilters = {}) {
  return useQuery<ProductsResponse>({
    queryKey: [PRODUCTS_KEY, filters],
    queryFn: async () => {
      const { data } = await api.get('/products', { params: filters });
      return data;
    },
  });
}

export function useProduct(id: string) {
  return useQuery<IProduct>({
    queryKey: [PRODUCTS_KEY, id],
    queryFn: async () => {
      const { data } = await api.get(`/products/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation<IProduct, Error, CreateProductDTO>({
    mutationFn: async (body) => {
      const { data } = await api.post('/products', body);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [PRODUCTS_KEY] }),
  });
}

export function useUpdateProduct(id: string) {
  const qc = useQueryClient();
  return useMutation<IProduct, Error, UpdateProductDTO>({
    mutationFn: async (body) => {
      const { data } = await api.put(`/products/${id}`, body);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [PRODUCTS_KEY] }),
  });
}

export function useAdjustStock(id: string) {
  const qc = useQueryClient();
  return useMutation<IProduct, Error, { delta: number }>({
    mutationFn: async (body) => {
      const { data } = await api.patch(`/products/${id}/stock`, body);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [PRODUCTS_KEY] }),
  });
}

export function useAdjustPrice(id: string) {
  const qc = useQueryClient();
  return useMutation<IProduct, Error, PriceAdjustDTO>({
    mutationFn: async (body) => {
      const { data } = await api.patch(`/products/${id}/price`, body);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [PRODUCTS_KEY] }),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await api.delete(`/products/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [PRODUCTS_KEY] }),
  });
}
