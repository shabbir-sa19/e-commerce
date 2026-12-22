"use client"

import { Cart } from "@/types/types"
import { useAuth } from "@clerk/nextjs"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Types } from "mongoose"

type CartProp = { productId: string | Types.ObjectId | undefined, quantity?: number }

export function useCart() {
  const { userId, isSignedIn, getToken } = useAuth()
  const queryClient = useQueryClient()

  const { data, error, isPending, refetch } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const token = await getToken()
      const response = await fetch(`/api/cart`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (!response.ok) {
        throw new Error(response.statusText)
      }
      const result: Cart = await response.json();
      return result
    },
  })

  const useUpdateCart = useMutation({
    mutationFn: async ({ productId, quantity }: CartProp) => {

    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] })
    }
  })
  const useRemoveCart = useMutation({
    mutationFn: async ({ productId }: CartProp) => {
      const token = await getToken()
      try {
        const response = await fetch("http://localhost:3000/api/cart", {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({})
        });

        if (response.ok) {
          const result = await response.json();
          console.log(result);
        }
      } catch (err) {
        console.error(err);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] })
    },
  })

  return {
    data, error, isPending,
    isSignedIn: Boolean(isSignedIn),
    userId, useUpdateCart, useRemoveCart, refetch

  }
}