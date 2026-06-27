import { fetchPlaylists } from "../api/fetchInfo/fetchPlaylists";
import { useState, useEffect } from "react";
import useStore from "../store/store";
import CatalogCard from "./reusable/CatalogCard";

export default function Playlists({user_id}) {
  const [playlistsData, setPlaylistsData] = useState([]);

  // playlists [id: 1, name: "nesto", songLocatin "/blabla"]
  useEffect(() => {
    if (!user_id) return;
    fetchPlaylists(user_id).then(setPlaylistsData).catch(console.error);
  }, [user_id]);
  console.log(playlistsData);

  return (
    <div className="playlist-container">
      {playlistsData.map((playlist) => (
        <CatalogCard
          key={playlist.id}
          item={playlist}
          type="playlist"
        />
      ))}
    </div>
  );
}