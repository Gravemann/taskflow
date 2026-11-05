import api from "@/api/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { computed, type Ref } from "vue";
import { type List } from "./list";

export function useLists(boardId: Ref<number>) {
    const queryClient = useQueryClient()

    const { data, isLoading, isError } = useQuery({
        queryKey: ['lists', boardId],
        queryFn: () => api.get<List[]>(`/lists?boardId=${boardId.value}`).then((res) => res.data)
    })

    const lists = computed(() => data.value ?? [])

    const createList = useMutation({
        mutationFn: (title: string) =>
            api.post<List>('/lists', { boardId: boardId.value, title, order: lists.value.length })
                .then((res) => res.data),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['lists', boardId] })
    })

    const updateList = useMutation({
        mutationFn: ({ id, title }: { id: number, title: string }) =>
            api.patch<List>(`/lists/${id}`, { title }).then((res) => res.data),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['lists', boardId] })
    })


    const deleteList = useMutation({
        mutationFn: (id: number) => api.delete<List>(`/lists/${id}`),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['lists', boardId] })
    })

    return { lists, isLoading, isError, createList, updateList, deleteList }
}