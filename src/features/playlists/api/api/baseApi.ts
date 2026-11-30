import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react'
import {toast} from "react-toastify";
import {isErrorWithDetail, isErrorWithProperty, trimToMaxLength} from "@/common/utils";

export const baseApi = createApi({
    reducerPath: 'baseApi',
    tagTypes: ['Playlist'],
    baseQuery: async (args, api, extraOptions) => {

        // await new Promise(resolve => setTimeout(resolve, 2000)) //delay

        const result = await fetchBaseQuery({
            baseUrl: import.meta.env.VITE_BASE_URL,
            headers: {
                'API-KEY': import.meta.env.VITE_API_KEY,
            },
            prepareHeaders: headers => {
                headers.set('Authorization', `Bearer ${import.meta.env.VITE_ACCESS_TOKEN}`)
                return headers
            },
            // responseHandler: (response) => {
            //     throw new Error("Parsing error")
            // }
        })(args, api, extraOptions)

        if (result.error) {
            switch (result.error.status) {
                case "TIMEOUT_ERROR":
                case 'FETCH_ERROR':
                case 'PARSING_ERROR':
                case 'CUSTOM_ERROR':
                    toast(result.error.error, {type: "error", theme: "colored"})
                    break


                case 404:
                    if (isErrorWithProperty(result.error.data, "error")) {
                        toast(result.error.data.error, {type: "error", theme: "colored"})
                    }
                    else {
                        toast(JSON.stringify(result.error.data), {type: 'error', theme: 'colored'})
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
                    if (isErrorWithDetail(result.error.data)) {
                        toast(trimToMaxLength(result.error.data.errors[0].detail), {type: "error", theme: "colored"})
                    }
                    else {
                        toast(JSON.stringify(result.error.data), {type: 'error', theme: 'colored'})
                    }
                    break

                default:
                    if (result.error.status >= 500 && result.error.status < 600) {
                        toast("Server error occurred. Please try again later.", {type: "error", theme: "colored"})
                    }
                    else {
                        toast("Some error occurred", {type: "error", theme: "colored"})
                    }
            }
        }

        return result
    },
    // keepUnusedDataFor: 60,
    // refetchOnReconnect: true,
    endpoints: () => ({}),
})