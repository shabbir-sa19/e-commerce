"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";

type Props = {
  q: string,
}
// [cart]
export function useShopper({ q }: Props) {
  const { isLoaded, isSignedIn, user } = useUser();
  const query = useQuery({
    queryKey: [q],
    queryFn: async () => {
      user
      return {}
    },
  })
  return {
    isLoaded,
    isSignedIn: Boolean(isSignedIn),
    user,
  };
}