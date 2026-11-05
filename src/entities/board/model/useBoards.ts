import api from "@/api/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { type Board } from "./board";
import { computed } from "vue";

export function useBoards() {
    const queryClient = useQueryClient()

    const { data, isLoading, isError } = useQuery({
        queryKey: ['boards'],
        queryFn: () => api.get<Board[]>('/boards').then((res) => res.data)
    })

    const boards = computed(() => data.value ?? [])

    const createBoard = useMutation({
        mutationFn: (title: string) => api.post<Board>('/boards', { title }).then((res) => res.data),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['boards'] })
    })

    const updateBoard = useMutation({
        mutationFn: ({ id, title }: { id: number, title: string }) =>
            api.patch<Board>(`/boards/${id}`, { title }).then((res) => res.data),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['boards'] })
    })

    const deleteBoard = useMutation({
        mutationFn: (id: number) => api.delete(`/boards/${id}`),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['boards'] })
    })

    return { boards, isLoading, isError, createBoard, updateBoard, deleteBoard }
}