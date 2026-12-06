import {createApi} from '@reduxjs/toolkit/query/react'
import {baseQueryWithReauth} from "@/app/api/baseQueryWithReauth";

export const baseApi = createApi({
    reducerPath: 'baseApi',
    tagTypes: ['Playlist', "Auth"],
    baseQuery: baseQueryWithReauth,
    // keepUnusedDataFor: 60,
    // refetchOnReconnect: true,
    endpoints: () => ({}),
})