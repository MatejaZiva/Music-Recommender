import { fetchPlaylists } from "../api/fetchInfo/fetchPlaylists";
import { useState, useEffect } from "react";
import useStore from "../store/store";
import CatalogCard from "./reusable/CatalogCard";
import { useTranslation } from "react-i18next";
export default function MyPlaylists({ user_id }) {
  const [playlistsData, setPlaylistsData] = useState([]);
  const playlistVersion = useStore(s => s.playlistVersion);
  useEffect(() => {
    if (!user_id) return;
    fetchPlaylists(user_id).then(setPlaylistsData).catch(console.error);
  }, [user_id, playlistVersion]);
  const friendPlaylists = playlistsData.filter((p) => p.visibility === "friend");
  const publicPlaylists = playlistsData.filter((p) => p.visibility === "public");
  const privatePlaylists = playlistsData.filter((p) => p.visibility === "private");
  const {t} = useTranslation();
  
 return (
    <div style={{ display: "flex", flexDirection: "column", gap: "40px" }}>
      {friendPlaylists.length === 0 && publicPlaylists.length === 0 && privatePlaylists.length === 0 && (
        <p className="section-title" style={{ fontSize: 20 }}>
          {t("No playlists to display.")}
        </p>
      )}
      {friendPlaylists.length !== 0 && (
      <div>
        <p className="green-text-glow section-title" style={{ fontSize: 20 }}>
          {t("Friend Playlists")}
        </p>
        <div className="playlist-list">
          {friendPlaylists.map((playlist) => (
            <CatalogCard key={playlist.id} item={playlist} type="playlist" />
          ))}
        </div>
      </div>
      )}
      {publicPlaylists.length !== 0 && (
      <div>
        <p className="blue-text-glow section-title" style={{ fontSize: 20 }}>
          {t("Public Playlists")}
        </p>
        <div className="playlist-list">
          {publicPlaylists.map((playlist) => (
            <CatalogCard key={playlist.id} item={playlist} type="playlist" />
          ))}
        </div>
      </div>
      )}
      {privatePlaylists.length !== 0 && (
      <div>
        <p className="orange-text-glow section-title" style={{ fontSize: 20 }}>
          {t("Private Playlists")}
        </p>
        <div className="playlist-list">
          {privatePlaylists.map((playlist) => (
            <CatalogCard key={playlist.id} item={playlist} type="playlist" />
          ))}
       
      </div>
    </div>
    )}
    </div>
  );
}
