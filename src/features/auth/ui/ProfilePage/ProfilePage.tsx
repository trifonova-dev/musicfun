import {useGetMeQuery} from "@/features/auth/api/authApi";
import {useFetchPlaylistsQuery} from "@/features/playlists/api/playlistsApi";
import {PlaylistsList} from "@/features/playlists/ui/PlaylistsPage/PlaylistsList/PlaylistsList";
import {CreatePlaylistForm} from "@/features/playlists/ui/PlaylistsPage/CreatePlaylistForm/CreatePlaylistForm";
import s from "./ProfilePage.module.css"
import {PlaylistSkeleton} from "@/features/playlists/ui/PlaylistsPage/PlaylistsSkeleton/PlaylistsSkeleton";
import {Navigate} from "react-router";
import {Path} from "@/common/routing/path";

export const ProfilePage = () => {
    const {data: meResponse, isLoading: isMeLoading} = useGetMeQuery()

    const {data: playlistsResponse, isLoading} = useFetchPlaylistsQuery({
            userId: meResponse?.userId,
        },
        {skip: !meResponse?.userId}
        // pollingInterval: 3000,//each request will repeat each 3 seconds
        // skipPollingIfUnfocused: true,//if unfocus-skip polling interval
    )

    if (!isMeLoading && !meResponse) return <Navigate to={Path.Playlists}/>
    if (isLoading || isMeLoading) return <PlaylistSkeleton/>

    return (
        <div>
            <h1>{meResponse?.login} page</h1>
            <div className={s.container}>
                <CreatePlaylistForm/>
                <PlaylistsList playlists={playlistsResponse?.data || []} isPlaylistsLoading={isLoading || isMeLoading}/>
            </div>
        </div>
    )
}