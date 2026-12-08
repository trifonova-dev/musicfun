import {useGetMeQuery} from "@/features/auth/api/authApi";
import {useFetchPlaylistsQuery} from "@/features/playlists/api/playlistsApi";
import {PlaylistsList} from "@/features/playlists/ui/PlaylistsPage/PlaylistsList/PlaylistsList";
import {CreatePlaylistForm} from "@/features/playlists/ui/PlaylistsPage/CreatePlaylistForm/CreatePlaylistForm";
import s from "./ProfilePage.module.css"

export const ProfilePage = () => {
    const {data: meResponse} = useGetMeQuery()

    const {data: playlistsResponse, isLoading} = useFetchPlaylistsQuery({
            userId: meResponse?.userId,
        },
        {skip: !meResponse?.userId}
        // pollingInterval: 3000,//each request will repeat each 3 seconds
        // skipPollingIfUnfocused: true,//if unfocus-skip polling interval
    )

    return (
        <div>
            <h1>{meResponse?.login} page</h1>
            <div className={s.container}>
                <CreatePlaylistForm/>
                <PlaylistsList playlists={playlistsResponse?.data || []} isPlaylistsLoading={isLoading}/>
            </div>
        </div>
    )
}