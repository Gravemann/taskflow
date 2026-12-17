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

    const createListMutation = useMutation({
        mutationFn: (title: string) =>
            api.post<List>('/lists', { 
                boardId: boardId.value, 
                title, 
                order: lists.value.length,
                isDoneColumn: false
            }) . then((res) => res.data),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['lists', boardId] })
    })

    const updateListMutation = useMutation({
        mutationFn: ({ id, title }: { id: number, title: string }) =>
            api.patch<List>(`/lists/${id}`, { title }).then((res) => res.data),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['lists', boardId] })
    })


    const deleteListMutation = useMutation({
        mutationFn: (id: number) => api.delete<List>(`/lists/${id}`),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['lists', boardId] })
    })

    const listIds = computed(() => lists.value.map((l) => l.id))
    const deletingListId = computed<number | null>(() => 
        deleteListMutation.isPending.value ? (deleteListMutation.variables.value ?? null) : null
    )

    function addList(title: string) {
        createListMutation.mutate(title)
    }

    function updateList(id: number, title: string) {
        updateListMutation.mutate({ id, title })
    }

    function deleteList(id: number) {
        deleteListMutation.mutate(id)
    }

    return { lists, listIds, isLoading, isError, updateList, deleteList, addList, isCreatingList: createListMutation.isPending, isDeletingList: deleteListMutation.isPending, isUpdatingList: updateListMutation.isPending, deletingListId }
}