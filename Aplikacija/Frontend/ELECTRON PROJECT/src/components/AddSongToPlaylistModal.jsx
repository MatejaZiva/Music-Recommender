import { sendPlaylist } from "../api/setInfo/sendPlaylist";
import  useStore from "../store/store"
import { useEffect, useState } from "react"
import { fetchPlaylists } from "../api/fetchInfo/fetchPlaylists";

export default function AddSongToPlaylistModal({ user_id })
{
    const [error, setError] = useState(null);
    const [playlistsData, setPlaylistsData] = useState([]);
    const [selectedPlaylists, setSelectedPlaylists] = usestate([]);
    useEffect(() => {
    if (!user_id) return;
    fetchPlaylists(user_id).then(setPlaylistsData);
  }, [user_id]);
  console.log(playlistsData);

    function togglePlaylist(id) {
    setSelectedPlaylists(prev => {
        if (prev.includes(id)) {
        const filtered = prev.filter(p => p !== id);
        return filtered;
        } else {
        const updated = [...prev, id];
        return updated;
        }
    });
}
    return(
        <div className="modal-container">
            <div className="playlist-container">
              {playlistsData.map(playlist => (
                <div key={playlist.id}>{playlist.name}</div>
              ))}
            </div>
            <button className="right bottom">Accept</button>
        </div>
    )
}



