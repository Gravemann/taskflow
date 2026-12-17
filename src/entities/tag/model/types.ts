export const TAG_COLORS = [
    { key: 'red', hex: '#e53e3e' },
    { key: 'orange', hex: '#ed8936' },
    { key: 'yellow', hex: '#d69e2e' },
    { key: 'green', hex: '#38a169' },
    { key: 'teal', hex: '#319795' },
    { key: 'blue', hex: '#3182ce' },
    { key: 'purple', hex: '#805ad5' }
] as const

export type TagColor = typeof TAG_COLORS[number]['key']

export function getTagColorHex(color: TagColor): string {
    return TAG_COLORS.find((c) => c.key === color)!.hex
}