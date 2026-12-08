import * as z from 'zod'
import {loginResponseSchema, type meResponseSchema} from "@/common/schemas/auth.schemas";


export type MeResponse = z.infer<typeof meResponseSchema>
export type LoginResponse = z.infer<typeof loginResponseSchema>

// Arguments
export type LoginArgs = {
    code: string
    redirectUri: string
    rememberMe: boolean
    accessTokenTTL?: string // e.g. "3m"
}