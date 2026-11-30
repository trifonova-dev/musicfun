/**
 * Type predicate to narrow an unknown error to an object with a string 'message' property
 */
import type {ApiErrorResponse} from "@/features/playlists/api/api/baseApi.types";

export function isErrorWithDetail(
    error: unknown,
): error is ApiErrorResponse {
    return (
        typeof error === 'object' &&
        error != null &&
        'errors' in error &&
        Array.isArray(error.errors) &&
        error.errors.length > 0 &&

        typeof error.errors[0].detail === 'string')
}