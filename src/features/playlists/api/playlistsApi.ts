import type {
    CreatePlaylistArgs,
    FetchPlaylistsArgs,
    PlaylistData,
    UpdatePlaylistArgs
} from "@/features/playlists/api/playlistsApi.types";
import {baseApi} from "@/app/api/baseApi";
import type {Images} from "@/common/types";
import {playlistCreateResponseSchema, playlistsResponseSchema} from "@/features/playlists/model/playlists.schemas";
import {errorToast} from "@/common/utils";
import {imagesSchema} from "@/common/schemas";


export const playlistsApi = baseApi.injectEndpoints({
    endpoints: build => ({
        fetchPlaylists: build.query({
            query: (params: FetchPlaylistsArgs) => ({
                url: `playlists`,
                params
            }),
            responseSchema: playlistsResponseSchema,
            catchSchemaFailure: (error) => {
                errorToast('Zod error. Details in the console', error.issues)
                return {
                    status: 'CUSTOM_ERROR',
                    error: 'Schema validation failed',
                }

            },
            providesTags: ["Playlist"],
        }),
        getOnePlaylist: build.query<{ data: PlaylistData }, string>({
            query: (playlistId) => ({
                url: `/playlists/${playlistId}`,
            }),
            providesTags: ["Playlist"],

        }),
        createPlaylist: build.mutation({
            query: (createPlaylistArgs: CreatePlaylistArgs) => ({
                url: 'playlists',
                method: 'post',
                body: {
                    data: {
                        type: "playlists",
                        attributes: createPlaylistArgs
                    }
                },
            }),
            responseSchema: playlistCreateResponseSchema,
            catchSchemaFailure: error => {
                errorToast('Zod error. Details in the console', error.issues)
                return {status: 'CUSTOM_ERROR', error: 'Schema validation failed'}
            },
            invalidatesTags: ["Playlist"],
        }),
        deletePlaylist: build.mutation<void, string>({
            query: (playlistId) => ({
                url: `/playlists/${playlistId}`,
                method: 'delete',

            }),
            invalidatesTags: ["Playlist"],
        }),
        updatePlaylist: build.mutation<void, { playlistId: string, body: UpdatePlaylistArgs }>({
            query: ({playlistId, body}) => ({
                url: `/playlists/${playlistId}`,
                method: 'put',
                body: {
                    data: {
                        type: "playlists",
                        attributes: body,
                    }
                },
            }),
            onQueryStarted: async ({playlistId, body}, {queryFulfilled, dispatch, getState}) => {
                console.log('в кэше:', playlistsApi.util.selectCachedArgsForQuery(getState(), 'fetchPlaylists'))
                console.log(1)

                const args = playlistsApi.util.selectCachedArgsForQuery(getState(), 'fetchPlaylists')

                const patchCollections: any[] = []

                args.forEach((arg) => {
                    patchCollections.push(
                        dispatch(
                            playlistsApi.util.updateQueryData('fetchPlaylists', {
                                    pageNumber: arg.pageNumber,
                                    pageSize: arg.pageSize,
                                    search: arg.search
                                },
                                (state) => {
                                    console.log(2)
                                    const index = state.data.findIndex(playlist => playlist.id === playlistId)
                                    if (index !== -1) {
                                        state.data[index].attributes = {
                                            ...state.data[index].attributes, ...body
                                        }
                                    }
                                }
                            ),
                        )
                    )
                })


                try {
                    console.log(3)
                    await queryFulfilled
                    console.log("success")
                }
                catch {
                    patchCollections.forEach(patchCollection => {
                        patchCollection.undo()
                    })
                    console.log("fail")
                }
            },
            invalidatesTags: ["Playlist"],
        }),
        uploadPlaylistCover: build.mutation<Images, { playlistId: string, file: File }>({
            query: ({playlistId, file}) => {
                const formData = new FormData()
                formData.append("file", file)
                return ({
                    url: `/playlists/${playlistId}/images/main`,
                    method: 'post',
                    body: formData
                })
            },
            responseSchema: imagesSchema,
            catchSchemaFailure: error => {
                errorToast('Zod error. Details in the console', error.issues)
                return {status: 'CUSTOM_ERROR', error: 'Schema validation failed'}
            },
            invalidatesTags: ["Playlist"]
        }),
        deletePlaylistCover: build.mutation<void, { playlistId: string }>({
            query: ({playlistId}) => ({
                url: `playlists/${playlistId}/images/main`,
                method: "delete"
            }),
            invalidatesTags: ["Playlist"]
        }),
    })
})

// `createApi` создает объект `API`, который содержит все эндпоинты в виде хуков,
// определенные в свойстве `endpoints`
export const {
    useFetchPlaylistsQuery,
    useCreatePlaylistMutation,
    useDeletePlaylistMutation,
    useUpdatePlaylistMutation,
    useGetOnePlaylistQuery,
    useLazyGetOnePlaylistQuery,
    useUploadPlaylistCoverMutation,
    useDeletePlaylistCoverMutation
} = playlistsApi