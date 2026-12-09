import type {
    CreatePlaylistArgs,
    FetchPlaylistsArgs,
    PlaylistCreatedEvent,
    PlaylistData, PlaylistUpdatedEvent,
    UpdatePlaylistArgs
} from "@/features/playlists/api/playlistsApi.types";
import {baseApi} from "@/app/api/baseApi";
import {playlistCreateResponseSchema, playlistsResponseSchema} from "@/features/playlists/model/playlists.schemas";
import {withZodCatch} from "@/common/utils";
import {imagesSchema} from "@/common/schemas";
import {SOCKET_EVENTS} from "@/common/constants";
import {subscribeToEvent} from "@/common/socket";


export const playlistsApi = baseApi.injectEndpoints({
    endpoints: build => ({
        fetchPlaylists: build.query({
            query: (params: FetchPlaylistsArgs) => ({
                url: `playlists`,
                params
            }),
            ...withZodCatch(playlistsResponseSchema),
            keepUnusedDataFor: 0, // 👈 очистка кэша сразу после размонтирования
            // skipSchemaValidation: process.env.NODE_ENV === "production" ,
            onCacheEntryAdded: async (_arg, {cacheDataLoaded, updateCachedData, cacheEntryRemoved}) => {
                await cacheDataLoaded;

                const unsubscribe = subscribeToEvent<PlaylistCreatedEvent>(SOCKET_EVENTS.PLAYLIST_CREATED, (message) => {
                    const newPlaylist = message.payload.data
                    updateCachedData((state) => {
                        state.data.pop()
                        state.data.unshift(newPlaylist);
                        state.meta.totalCount = state.meta.totalCount + 1
                        state.meta.pagesCount = Math.ceil(state.meta.totalCount / state.meta.pageSize)
                        // 2 вариант
                        // dispatch(playlistsApi.util.invalidateTags(['Playlist']))но тогда будут повторно уходить запросы
                    })
                })


                const unsubscribe2 = subscribeToEvent<PlaylistUpdatedEvent>(SOCKET_EVENTS.PLAYLIST_UPDATED, (message) => {
                    const newPlaylist = message.payload.data
                    updateCachedData((state) => {
                        const index = state.data.findIndex(playlist => playlist.id === newPlaylist.id)
                        if (index !== -1) {
                            state.data[index] = {...state.data[index], ...newPlaylist}
                        }
                    })
                })

                await cacheEntryRemoved  //ждет пока пользователь уйдет со страницы
                // пользователь ушёл со страницы → cacheEntryRemoved зарезолвился и только потом отписались
                unsubscribe()
                unsubscribe2()
//нужноо добавить отписку!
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
            ...withZodCatch(playlistCreateResponseSchema),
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
        uploadPlaylistCover: build.mutation({
            query: ({playlistId, file}: { playlistId: string, file: File }) => {
                const formData = new FormData()
                formData.append("file", file)
                return ({
                    url: `/playlists/${playlistId}/images/main`,
                    method: 'post',
                    body: formData
                })
            },
            ...withZodCatch(imagesSchema),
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