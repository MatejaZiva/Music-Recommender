import { fetchPlaylists } from "../api/fetchInfo/fetchPlaylists";
import { useState, useEffect } from "react";

import useStore from "../store/store";

export default function Playlists({user_id}) {
  const [playlistsData, setPlaylistsData] = useState([]);

  // playlists [id: 1, name: "nesto", songLocatin "/blabla"]
  useEffect(() => {
    if (!user_id) return;
    fetchPlaylists(user_id).then(setPlaylistsData);
  }, [user_id]);
  console.log(playlistsData);

  return (
    <div className="playlist-container">
      {playlistsData.map(playlist => (
        <div key={playlist.id}>{playlist.name}</div>
      ))}
    </div>
  );
}