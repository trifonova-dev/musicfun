import {createApi} from '@reduxjs/toolkit/query/react'
import {baseQueryWithReauth} from "@/app/api/baseQueryWithReauth";

export const baseApi = createApi({
    reducerPath: 'baseApi',
    tagTypes: ['Playlist', "Auth"],
    baseQuery: baseQueryWithReauth,
    // keepUnusedDataFor: 60,
    // refetchOnReconnect: true,
    endpoints: () => ({}),
    // skipSchemaValidation: process.env.NODE_ENV === "production" ,
    // skip schema validation for response in tests, since we'll be mocking the response
})
console.log(process.env.NODE_ENV)