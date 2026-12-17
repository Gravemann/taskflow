import type { Tag } from "../model/tag";

export function resolveTags(tags: readonly Tag[], tagIds: readonly number[]): Tag[] {
    return tagIds
        .map((id) => tags.find((tag) => tag.id === id))
        .filter((tag): tag is Tag => tag !== undefined )
}