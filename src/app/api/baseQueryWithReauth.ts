import type {BaseQueryFn, FetchArgs, FetchBaseQueryError,} from '@reduxjs/toolkit/query'

import {Mutex} from 'async-mutex'
import {baseQuery} from "@/app/api/baseQuery";
import {handleErrors, isTokens} from "@/common/utils";
import {AUTH_KEYS} from "@/common/constants";
import {baseApi} from "@/app/api/baseApi";

// create a new mutex
const mutex = new Mutex()

export const baseQueryWithReauth: BaseQueryFn<
    string | FetchArgs,
    unknown,
    FetchBaseQueryError
> = async (args, api, extraOptions) => {
    // await new Promise((resolve) => setTimeout(resolve, 2000))
    // wait until the mutex is available without locking it
    await mutex.waitForUnlock()

    let result = await baseQuery(args, api, extraOptions)

    if (result.error && result.error.status === 401) {
        // checking whether the mutex is locked
        if (!mutex.isLocked()) {
            const release = await mutex.acquire()
            try {
                const refreshToken = localStorage.getItem(AUTH_KEYS.refreshToken)

                if (refreshToken === null) {
                    return result
                }
                const refreshResult = await baseQuery(
                    {
                        url: '/auth/refresh',
                        method: 'POST',
                        body: {refreshToken},
                    },
                    api,
                    extraOptions,
                )
                if (refreshResult.data && isTokens(refreshResult.data)) {
                    localStorage.setItem(AUTH_KEYS.refreshToken, refreshResult.data.refreshToken)
                    localStorage.setItem(AUTH_KEYS.accessToken, refreshResult.data.accessToken)
                    // api.dispatch(tokenReceived(refreshResult.data))//  change!!!
                    // retry the initial query
                    result = await baseQuery(args, api, extraOptions)
                }
                else {
                    // @ts-expect-error logout добавлен в baseApi через injectEndpoints в authApi
                    api.dispatch(baseApi.endpoints.logout.initiate())
                    // api.dispatch(loggedOut())//  change!!!
                }
            }
            finally {
                // release must be called once the mutex should be released again.
                release()
            }
        }
        else {
            // wait until the mutex is available without locking it
            await mutex.waitForUnlock()
            result = await baseQuery(args, api, extraOptions)
        }
    }

    if (result.error && result.error.status !== 401) {
        handleErrors(result.error)
    }

    return result
}