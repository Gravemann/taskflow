import api from "@/api/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { computed, type Ref } from "vue";
import type { Tag } from "./tag";
import type { TagColor } from "./types";

export function useTags(boardId: Ref<number>) {
    const queryClient = useQueryClient()

    const { data, isLoading, isError } = useQuery({
        queryKey: ['tags', boardId],
        queryFn: () => api.get<Tag[]>(`/tags?boardId=${boardId.value}`).then((res) => res.data)
    })

    const tags = computed(() => data.value ?? [])

    const addTagMutation = useMutation({
        mutationFn: (newTag: { name: string, color: TagColor }) => 
            api.post<Tag>('/tags', { ...newTag, boardId: boardId.value })
            .then((res) => res.data),
        onMutate: async (variables: { name: string, color: TagColor }) => {
            await queryClient.cancelQueries({ queryKey: ['tags', boardId] })

            const previousTags = queryClient.getQueryData<Tag[]>(['tags', boardId])

            const tempId = Date.now()

            queryClient.setQueryData<Tag[]>(['tags', boardId], (oldTags) => {
                if (!oldTags) return []
                const newTag: Tag = {
                    id: tempId,
                    name: variables.name,
                    color: variables.color,
                    boardId: boardId.value,
                }

                return [...oldTags, newTag]
            })

            return { previousTags, tempId }
        },
        onError: (_error, _variables, context) => {
            queryClient.setQueryData(['tags', boardId], context?.previousTags)
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['tags', boardId] })
        } 
    })

    function addTag(name: string, color: TagColor) {
        addTagMutation.mutate({ name, color })
    }

    const updateTagMutation = useMutation({
        mutationFn: (variables: { id: number, name: string, color: TagColor }) => 
            api.patch<Tag>(`/tags/${variables.id}`, {
                name: variables.name,
                color: variables.color 
            }).then((res) => res.data),
        onMutate: async (variables: { id: number, name: string, color: TagColor }) => {
            await queryClient.cancelQueries({ queryKey: ['tags', boardId] })

            const previousTags = queryClient.getQueryData<Tag[]>(['tags', boardId])

            queryClient.setQueryData<Tag[]>(['tags', boardId], (oldTags) => {
                if (!oldTags) return []

                return oldTags.map((t) => 
                    t.id === variables.id ? { ...t, name: variables.name, color: variables.color } : t
                )
            })

            return { previousTags }
        },
        onError: (_error, _variables, context) => {
            queryClient.setQueryData(['tags', boardId], context?.previousTags)
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['tags', boardId] })
        }
    })

    function updateTag(id: number, name: string, color: TagColor) {
        updateTagMutation.mutate({ id, name, color })
    }

    const deleteTagMutation = useMutation({
        mutationFn: (tagId: number) => api.delete(`/tags/${tagId}`),
        onMutate: async (tagId: number) => {
            await queryClient.cancelQueries({ queryKey: ['tags', boardId] })

            const previousTags = queryClient.getQueryData<Tag[]>(['tags', boardId])

            queryClient.setQueryData<Tag[]>(['tags', boardId], (oldTags) => {
                if (!oldTags) return []

                return oldTags.filter((t) => t.id !== tagId)
            })

            return { previousTags }
        },
        onError: (_error, _variables, context) => {
            queryClient.setQueryData<Tag[]>(['tags', boardId], context?.previousTags)
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['tags', boardId] })
        }
    })

    function deleteTag(tagId: number) {
        if (!tagId) return
        deleteTagMutation.mutate(tagId)
    }

    return { tags, isLoadingTags: isLoading, isErrorTags: isError, addTag, updateTag, deleteTag }
}