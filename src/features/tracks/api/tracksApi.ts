import {baseApi} from "@/app/api/baseApi";
import type {FetchTracksResponse} from "@/features/tracks/api/tracksApi.types";
import {fetchTracksResponseSchema} from "@/features/tracks/model/tracks.schemas";
import {withZodCatch} from "@/common/utils";

export const tracksApi = baseApi.injectEndpoints({
    endpoints: build => ({
        fetchTracks: build.infiniteQuery<FetchTracksResponse, void, number>({
            infiniteQueryOptions: {
                initialPageParam: 1,
                getNextPageParam: (lastPage, _allPages, lastPageParam) => {
                    return lastPageParam < (lastPage.meta as { pagesCount: number }).pagesCount
                        ? lastPageParam + 1
                        : undefined
                }
            },
            query: ({pageParam}) => ({
                url: 'playlists/tracks',
                params: {pageNumber: pageParam, paginationType: "offset", pageSize: 10},
            }),
            ...withZodCatch(fetchTracksResponseSchema),
        }),
    }),
})

export const {useFetchTracksInfiniteQuery} = tracksApi