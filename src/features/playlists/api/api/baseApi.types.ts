export type ApiErrorResponse = {
    errors: {
        status: string
        code: string
        title: string
        detail: string
    }[]
}