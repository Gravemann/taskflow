export interface NetworkError {
    type: 'network'
    message: string
}

export interface ServerError {
    type: 'server'
    message: string
}

export interface ValidationError {
    type: 'validation'
    message: string
    fields: Record<string, string[]>
}

export interface ClientError {
    type: 'client'
    message: string
}

export type ApiError = NetworkError | ServerError | ValidationError | ClientError
