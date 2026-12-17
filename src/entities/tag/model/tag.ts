import type { TagColor } from "./types"

export interface Tag {
    id: number
    name: string
    color: TagColor
    boardId: number
}