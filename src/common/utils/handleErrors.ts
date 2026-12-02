import type {FetchBaseQueryError} from "@reduxjs/toolkit/query";
import {errorToast, isErrorWithDetail, isErrorWithProperty, trimToMaxLength} from "@/common/utils";

export const handleErrors = (error: FetchBaseQueryError) => {
    switch (error.status) {
        case "TIMEOUT_ERROR":
        case 'FETCH_ERROR':
        case 'PARSING_ERROR':
        case 'CUSTOM_ERROR':
            errorToast(error.error)
            break

        case 404:
            if (isErrorWithDetail(error.data)) {
                errorToast(trimToMaxLength(error.data.errors[0].detail))
            }
            else if (isErrorWithProperty(error.data, "error")) {
                errorToast(error.data.error)
            }
            else {
                errorToast(JSON.stringify(error.data))
            }
            break

        case 429:
        case 401:
        case 403:
        case 400:
            // 1. Type Assertions
            // toast((result.error.data as ApiErrorResponse).errors[0].detail, {
            //     type: "error",
            //     theme: "colored"
            // })
            // 2. JSON.stringify
            // toast(JSON.stringify(result.error.data) , {type: 'error', theme: 'colored'})
            // 3. Type Predicate
            if (isErrorWithDetail(error.data)) {
                errorToast(trimToMaxLength(error.data.errors[0].detail))
            }
            else {
                errorToast(JSON.stringify(error.data))
            }
            break

        default:
            if (error.status >= 500 && error.status < 600) {
                errorToast("Server error occurred. Please try again later.")
            }
            else {
                errorToast("Some error occurred")
            }
    }
}