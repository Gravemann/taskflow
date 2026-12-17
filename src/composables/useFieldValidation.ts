import { ref, watch, type Ref } from "vue";

interface ValidateOptions {
    requiredMessage: string
    existingValues?: Ref<readonly string[]>
    duplicateMessage?: string
    excludeValue?: string
}

export function useFieldValidation(value: Ref<string>, options: ValidateOptions) {
    const error = ref('')

    function validate(): boolean {
        const trimmed = value.value.trim()

        if (!trimmed) {
            error.value = options.requiredMessage
            return false
        }

        if (options.existingValues) {
            const normalized = trimmed.toLowerCase()
            const isDuplicate = options.existingValues.value.some((existing) => {
                if (options.excludeValue && existing === options.excludeValue) return false
                return existing.trim().toLowerCase() === normalized
            })

            if (isDuplicate) {
                error.value = options.duplicateMessage ?? 'This value is already taken'
                return false
            }
        }

        error.value = ''
        return true
    }

    watch(value, () => {
        if (error.value) error.value = ''
    })

    return { error, validate }
}