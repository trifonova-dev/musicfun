import type {
    CreatePlaylistArgs,
    FetchPlaylistsArgs,
    PlaylistCreatedEvent,
    PlaylistData,
    UpdatePlaylistArgs
} from "@/features/playlists/api/playlistsApi.types";
import {baseApi} from "@/app/api/baseApi";
import {playlistCreateResponseSchema, playlistsResponseSchema} from "@/features/playlists/model/playlists.schemas";
import {withZodCatch} from "@/common/utils";
import {imagesSchema} from "@/common/schemas";
import {io} from "socket.io-client";
import {SOCKET_EVENTS} from "@/common/constants";
import {subscribeToEvent} from "@/common/socket/subscribeToEvent";


export const playlistsApi = baseApi.injectEndpoints({
    endpoints: build => ({
        fetchPlaylists: build.query({
            query: (params: FetchPlaylistsArgs) => ({
                url: `playlists`,
                params
            }),
            ...withZodCatch(playlistsResponseSchema),
            keepUnusedDataFor: 0, // 👈 очистка сразу после размонтирования
            // skipSchemaValidation: process.env.NODE_ENV === "production" ,
            onCacheEntryAdded: async (_arg, {cacheDataLoaded, updateCachedData, cacheEntryRemoved}) => {
                await cacheDataLoaded;

                const socket = io(import.meta.env.VITE_SOCKET_URL, {
                    path: "/api/1.0/ws",
                    transports: ["websocket"],
                })

                socket.on("connect", () => {
                    console.log("connect to server" + " " + socket.id); // x8WIv7-mJelg7on_ALbx
                });

                subscribeToEvent<PlaylistCreatedEvent>(SOCKET_EVENTS.PLAYLIST_CREATED, (message) => {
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


                await cacheEntryRemoved

                socket.on("disconnect", () => {
                    console.log("disconnect" + " " + socket.id); // x8WIv7-mJelg7on_ALbx
                });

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