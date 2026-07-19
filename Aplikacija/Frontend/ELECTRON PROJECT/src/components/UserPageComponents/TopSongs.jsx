import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Play, Pause, Ellipsis } from "lucide-react";
import useStore from "../../store/store";
import getImageUrl from "../../utils/getImageUrl";
import songAlternative from "../../assets/songAlternative.jpg";
import UniversalMenu from "../reusable/UniversalMenu";
import AddSongToPlaylistModal from "../AddSongToPlaylistModal";
import { postSongToPage } from "../../api/userApi";
import { useImageUrl } from "../../utils/useImageUrl";

const TopSongRow = ({ song, index, listOfSongs, artist, artistId }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const currentSong = useStore((s) => s.currentSong);
  const isPlaying = useStore((s) => s.isPlaying);

  const [isHovered, setIsHovered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);

  const isActive = currentSong?.id === song?.id;
  const isCurrentlyPlaying = isActive && isPlaying;
  // const imgSrc = getImageUrl(song?.pictureLocation) || songAlternative;
  const imgSrc = useImageUrl(song?.pictureLocation) || songAlternative;

  const handlePlay = async (e) => {
    e.stopPropagation();
    if (listOfSongs && listOfSongs.length > 0) {
      await useStore.getState().playFromList(listOfSongs, index);
    } else {
      await useStore.getState().playSong(song, index);
    }
  };

  const handleNav = (e, path) => {
    e.stopPropagation();
    navigate(path);
  };

  const rowStyle = {
    padding: "8px 16px",
    borderRadius: "24px",
    transition: "background-color 0.2s ease, transform 0.2s ease",
    backgroundColor: isHovered ? "rgba(255, 255, 255, 0.04)" : "transparent",
  };

  return (
    <>
      <div
        className="top-song-row flex-row-center gap-32 clickable"
        style={rowStyle}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onDoubleClick={handlePlay}
      >
        <div
          style={{
            width: "30px",
            textAlign: "center",
            fontSize: "0.9rem",
          }}
        >
          <span style={{ fontWeight: isActive ? "bold" : "normal" }}>
            {index + 1}
          </span>
        </div>

        <img
          src={imgSrc}
          alt={song?.name}
          className="size-50 song-card-cover"
          style={{
            borderRadius: "14px",
            cursor: "pointer",
            objectFit: "cover",
          }}
          onClick={(e) => handleNav(e, `/catalog/album/${song?.albumId}`)}
          onError={(e) => (e.currentTarget.src = songAlternative)}
        />

        <div className="song-info flex-column" style={{ flex: 1, gap: "2px" }}>
          <div
            className={`song-name ${isActive ? "active" : ""}`}
            style={{
              fontWeight: "600",
              cursor: "pointer",
              fontSize: "0.95rem",
            }}
            onClick={(e) => handleNav(e, `/song/${song?.id}`)}
          >
            {song?.name}
          </div>
          <div
            className="song-artist"
            style={{ fontSize: "0.8rem", opacity: 0.6, cursor: "pointer" }}
            onClick={(e) =>
              handleNav(e, `/user/artist/${artistId || song?.ownerId}`)
            }
          >
            {artist || song?.ownerName || t("Unknown Artist")}
          </div>
        </div>

        <div
          style={{
            width: "80px",
            textAlign: "right",
            opacity: 0.5,
            fontSize: "0.85rem",
          }}
        >
          {song.popularity?.toLocaleString()}
        </div>

        <div
          style={{
            position: "relative",
            width: "24px",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <Ellipsis
            size={18}
            style={{
              opacity: isHovered || menuOpen ? 1 : 0.3,
              transition: "opacity 0.2s",
            }}
            className="icon-action"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen(!menuOpen);
            }}
          />
          <UniversalMenu
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            items={[
              {
                label: t("Add to playlist"),
                onClick: () => setShowPlaylistModal(true),
              },
              {
                label: t("Add to queue"),
                onClick: () => useStore.getState().addToQueue(song),
              },
              {
                label: t("Add to favourite songs"),
                onClick: () => postSongToPage?.(song.id),
              },
            ]}
          />
        </div>
      </div>

      {showPlaylistModal && (
        <AddSongToPlaylistModal
          song={song}
          onClose={() => setShowPlaylistModal(false)}
        />
      )}
    </>
  );
};

export default function TopSongs({ listOfSongs = [], artist, artistId }) {
  if (!listOfSongs || listOfSongs.length === 0) return null;

  return (
    <div
      className="flex-column top-songs-container"
      style={{
        background: "none",
        padding: "10px 0",
        gap: "4px",
      }}
    >
      {listOfSongs.map((song, index) => {
        if (!song) return null;
        return (
          <TopSongRow
            key={song.id ?? index}
            song={song}
            index={index}
            listOfSongs={listOfSongs}
            artist={artist}
            artistId={artistId}
          />
        );
      })}
    </div>
  );
}
