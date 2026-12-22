import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import type { Cart, Category, FlashSale, NotificationPage, Order, Product, SearchProductsResult, Voucher } from '../types'
import { withQuery } from '../lib/api'

export function useCart() {
  const { isAuthenticated } = useAuth()
  return useQuery({
    queryKey: ['cart'],
    queryFn: ({ signal }) => api.get<Cart>('/cart', signal),
    enabled: isAuthenticated,
  })
}

export function useUnreadNotifications() {
  const { isAuthenticated } = useAuth()
  return useQuery({
    queryKey: ['notifications-unread'],
    queryFn: ({ signal }) => api.get<{ unread_count: number }>('/notifications/unread-count', signal),
    enabled: isAuthenticated,
    refetchInterval: 30_000,
  })
}

export function useNotifications(limit = 30) {
  const { isAuthenticated } = useAuth()
  return useQuery({
    queryKey: ['notifications', limit],
    queryFn: ({ signal }) => api.get<NotificationPage>(`/notifications?limit=${limit}`, signal),
    enabled: isAuthenticated,
  })
}

/** Tree kategori butuh login (endpoint auth di backend). */
export function useCategories() {
  const { isAuthenticated } = useAuth()
  return useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => api.get<Category[]>('/categories', signal),
    enabled: isAuthenticated,
    staleTime: 5 * 60_000,
  })
}

export function flattenCategories(tree: Category[] | undefined): Category[] {
  if (!tree) return []
  const out: Category[] = []
  const walk = (nodes: Category[]) => {
    for (const node of nodes) {
      out.push(node)
      if (node.children?.length) walk(node.children)
    }
  }
  walk(tree)
  return out
}

export function useProductSearch(params: { q?: string; categoryId?: number | null; limit?: number; offset?: number }) {
  return useQuery({
    queryKey: ['product-search', params],
    queryFn: ({ signal }) =>
      api.get<SearchProductsResult>(
        withQuery('/products/_search', {
          q: params.q,
          category_id: params.categoryId ?? undefined,
          limit: params.limit ?? 24,
          offset: params.offset ?? 0,
        }),
        signal,
      ),
    placeholderData: (prev) => prev,
  })
}

export function useProduct(id: number | undefined) {
  return useQuery({
    queryKey: ['product', id],
    queryFn: ({ signal }) => api.get<Product>(`/products/${id}`, signal),
    enabled: Boolean(id),
  })
}

export function useFlashSales() {
  const { isAuthenticated } = useAuth()
  return useQuery({
    queryKey: ['flash-sales'],
    queryFn: ({ signal }) => api.get<{ items: FlashSale[] }>('/flash-sales?limit=20', signal),
    enabled: isAuthenticated,
  })
}

export function useVouchers() {
  const { isAuthenticated } = useAuth()
  return useQuery({
    queryKey: ['vouchers'],
    queryFn: ({ signal }) => api.get<{ items: Voucher[] }>('/vouchers?limit=100', signal),
    enabled: isAuthenticated,
  })
}

export function useOrders() {
  const { isAuthenticated } = useAuth()
  return useQuery({
    queryKey: ['orders'],
    queryFn: ({ signal }) => api.get<{ items: Order[] }>('/orders?limit=50', signal),
    enabled: isAuthenticated,
  })
}

