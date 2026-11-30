/**
 * Type predicate to narrow an unknown error to an object with a string 'message' property
 */
export function isErrorWithErrorField(
    error: unknown,
): error is { error: string } {
    return (
        typeof error === 'object' &&
        error != null &&
        'error' in error &&
        typeof error.error === 'string'
    )
}