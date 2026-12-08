import {baseApi} from "@/app/api/baseApi";
import type {LoginArgs} from "@/features/auth/api/authApi.types";
import {AUTH_KEYS} from "@/common/constants";
import {loginResponseSchema, meResponseSchema} from "@/features/auth/model/auth.schemas";
import {withZodCatch} from "@/common/utils";

export const authApi = baseApi.injectEndpoints({
    endpoints: build => ({
        getMe: build.query({
            query: () => `auth/me`,
            ...withZodCatch(meResponseSchema),
            providesTags: ["Auth"]
        }),
        login: build.mutation({
            query: (payload: LoginArgs) => {
                return {
                    method: "post",
                    url: "/auth/login",
                    body: {...payload, accessTokenTTL: "1h"}

                }
            },
            ...withZodCatch(loginResponseSchema),
            onQueryStarted: async (_args, {dispatch, queryFulfilled}) => {
                const {data} = await queryFulfilled
                localStorage.setItem(AUTH_KEYS.accessToken, data.accessToken)
                localStorage.setItem(AUTH_KEYS.refreshToken, data.refreshToken)
                // Invalidate after saving tokens:
                dispatch(authApi.util.invalidateTags(["Auth"]))
            },
        }),
        logout: build.mutation<void, void>({
            query: () => {
                const refreshToken = localStorage.getItem(AUTH_KEYS.refreshToken)
                return {
                    method: "post",
                    url: "/auth/logout",
                    body: {refreshToken}
                }
            },
            onQueryStarted: async (_args, {dispatch, queryFulfilled}) => {
                await queryFulfilled
                localStorage.removeItem(AUTH_KEYS.accessToken)
                localStorage.removeItem(AUTH_KEYS.refreshToken)
                dispatch(baseApi.util.resetApiState())
            }
        })
    }),
})

export const {useGetMeQuery, useLoginMutation, useLogoutMutation} = authApi