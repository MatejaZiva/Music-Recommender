import CatalogCard from "../reusable/CatalogCard";
import { useTranslation } from "react-i18next";

export default function Playlists({ playlists = [] }) {
  const {t} = useTranslation();
  const friendPlaylists = playlists.filter((p) => p.visibility === "friend");
  const publicPlaylists = playlists.filter((p) => p.visibility === "public");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "40px" }}>
      {friendPlaylists.length === 0 && publicPlaylists.length === 0 && (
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
    </div>
  );
}
