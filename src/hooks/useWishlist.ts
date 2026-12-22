import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import type { CursorPage, WishlistItem } from '../types'

export function useWishlist() {
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const listQuery = useQuery({
    queryKey: ['wishlist'],
    queryFn: ({ signal }) => api.get<CursorPage<WishlistItem>>('/wishlist?limit=100', signal),
    enabled: isAuthenticated,
  })

  const items = listQuery.data?.items ?? []
  const wishlistedIds = new Set(items.map((item) => item.product_id))

  const toggleMutation = useMutation({
    mutationFn: async (productId: number) => {
      if (wishlistedIds.has(productId)) {
        await api.delete<unknown>(`/products/${productId}/wishlist`)
        return { productId, added: false }
      }
      await api.post<unknown>(`/products/${productId}/wishlist`)
      return { productId, added: true }
    },
    onSuccess: ({ added }) => {
      void queryClient.invalidateQueries({ queryKey: ['wishlist'] })
      toast({ title: added ? 'Masuk ke wishlist' : 'Dihapus dari wishlist', tone: 'success' })
    },
    onError: (error) => {
      toast({ title: 'Wishlist gagal diperbarui', description: (error as Error).message, tone: 'error' })
    },
  })

  return {
    items,
    wishlistedIds,
    isLoading: listQuery.isLoading,
    toggle: (productId: number) => toggleMutation.mutate(productId),
    isToggling: toggleMutation.isPending,
  }
}
