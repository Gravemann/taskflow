import { isApiError } from './isApiError'
// All negative scenarios(false expected)
it.each([
    ['a primitive string', 'some error'],
    ['a nubmber', 25],
    ['null', null],
    ['undefined', undefined],
    ['an object without type property', { message: 'Failed' }],
    ['an object with non-string type', { type: 23 }],
    ['an object with invalid type string', { type: 'something_else' }],
])('returns false when input is %s', (_description, input) => {
    expect(isApiError(input)).toBe(false)
})

// All positive scenarios(true expected)
it.each([['network'], ['server'], ['validation'], ['client']])(
    'returns true when error is %s',
    (validType) => {
        const validError = { type: validType }
        expect(isApiError(validError)).toBe(true)
    }
)
