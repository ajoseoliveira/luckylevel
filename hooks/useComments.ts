import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { supabase } from "@/lib/supabase/client"

export function useComments(postId: string) {
  return useInfiniteQuery({
    queryKey: ["comments", postId],
    queryFn: async ({ pageParam }: { pageParam?: string }) => {
      const q = supabase
        .from("post_comments")
        .select("id, text, created_at, author_id, parent_id")
        .eq("post_id", postId)
        .order("created_at", { ascending: false })
        .limit(20)
      if (pageParam) q.lt("created_at", pageParam)
      const { data, error } = await q
      if (error) throw error
      return data
    },
    getNextPageParam: (last) => last?.at(-1)?.created_at,
  })
}

export function useAddComment(postId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ text, parent_id }: { text: string; parent_id?: string }) =>
      supabase.from("post_comments").insert({ post_id: postId, text, parent_id: parent_id ?? null }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["comments", postId] }),
  })
}
