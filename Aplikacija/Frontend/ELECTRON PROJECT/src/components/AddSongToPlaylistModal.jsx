import { sendPlaylist } from "../api/sendInfo/sendPlaylist";
import  useStore from "../store/store"
import { useEffect, useState } from "react"
import { fetchPlaylists } from "../api/fetchInfo/fetchPlaylists";
import { sendSongToPlaylist } from "../api/sendInfo/sendSongToPlaylist";
import CatalogCard from "./reusable/CatalogCard";

export default function AddSongToPlaylistModal({ song, onClose })
{
    const [error, setError] = useState(null);
    const [playlistsData, setPlaylistsData] = useState([]);
    const [selectedPlaylists, setSelectedPlaylists] = useState([]);
    const user = useStore((s) => s.user);

    useEffect(() => {
  if (!user?.id) return;

  const loadPlaylists = async () => {
    try {
      const data = await fetchPlaylists(user.id);
      setPlaylistsData(data);
    }
    catch(err) {
      setError(err.message);
    }
  };

  loadPlaylists();
}, [user]);

const togglePlaylist = (playlistId) => {
  setSelectedPlaylists(prev =>
    prev.includes(playlistId)
      ? prev.filter(id => id !== playlistId)
      : [...prev, playlistId]
  );
};

const handleAccept = async () => {
  try {

    await Promise.all(
      selectedPlaylists.map(id =>
        sendSongToPlaylist(id, song.id)
      )
    );

    onClose();
  }
  catch(err) {
    setError(err.message);
  }
};
    


    return(
        <div className="modal-container">
            <div className="playlist-container">
  {playlistsData.map((playlist) => {
    const isSelected = selectedPlaylists.includes(playlist.id);

    return (
      <div
        key={playlist.id}
        className={`playlist-option ${
          isSelected ? "selected" : ""
        }`}
        onClick={() => togglePlaylist(playlist.id)}
      >
        <CatalogCard
          item={playlist}
          type="playlist"
        />

        {isSelected && (
          <div className="playlist-checkmark">
            ✓
          </div>
        )}
      </div>
    );
  })}
</div>
<button
  className="glass-button right bottom"
  onClick={handleAccept}
>
  Accept
</button>
        </div>
    )
}



