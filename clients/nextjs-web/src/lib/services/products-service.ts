import { apiRequest } from '@/lib/api-client';
import {
  CreateProductRequest,
  PagedResult,
  Product,
  UpdateProductRequest
} from '@/types/api';

export interface ProductQuery {
  pageNumber?: number;
  pageSize?: number;
  search?: string;
  sortBy?: string;
  sortDescending?: boolean;
}

export const productsService = {
  getAll(query: ProductQuery = {}): Promise<PagedResult<Product>> {
    const params = new URLSearchParams({
      pageNumber: String(query.pageNumber ?? 1),
      pageSize: String(query.pageSize ?? 10)
    });

    if (query.search?.trim()) params.set('search', query.search.trim());
    if (query.sortBy) params.set('sortBy', query.sortBy);
    if (query.sortDescending !== undefined) {
      params.set('sortDescending', String(query.sortDescending));
    }

    return apiRequest<PagedResult<Product>>(`/products?${params.toString()}`);
  },

  create(payload: CreateProductRequest): Promise<Product> {
    return apiRequest<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  update(id: string, payload: UpdateProductRequest): Promise<Product> {
    return apiRequest<Product>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },

  delete(id: string): Promise<void> {
    return apiRequest<void>(`/products/${id}`, { method: 'DELETE' });
  }
};
