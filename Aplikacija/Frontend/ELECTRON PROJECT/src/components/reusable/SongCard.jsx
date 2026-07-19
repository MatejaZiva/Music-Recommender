import useStore from "../../store/store";
import { useState } from "react";
import songAlternative from "../../assets/songAlternative.jpg";
import getImageUrl from "../../utils/getImageUrl";
import AddSongToPlaylistModal from "../AddSongToPlaylistModal";
import UniversalMenu from "./UniversalMenu";
import { Menu, Play, Pause, Ellipsis, X } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { postSongToPage } from "../../api/userApi";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useImageUrl } from "../../utils/useImageUrl";



export default function SongCard({ 
  songList, 
  song, 
  index, 
  editMode, 
  onDelete, 
  // NOVI PROPSI:
  voteStatus = null, 
  disableNav = false, 
  onCardClick 
}) {
  const navigate = useNavigate();
  const {t} = useTranslation();
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: song?.id });

  let borderColor = "transparent";
  if (voteStatus === true) borderColor = "#4ade80"; 
  if (voteStatus === false) borderColor = "#f87171"; 

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    border: `2px solid ${borderColor}`,
    borderRadius: "8px"
  };

  const currentSong = useStore((s) => s.currentSong);
  const isPlaying = useStore((s) => s.isPlaying);

  const [open, setOpen] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);

  // const imgSrc = getImageUrl(song?.pictureLocation) || songAlternative;
  const imgSrc = useImageUrl(song?.pictureLocation) || songAlternative;
  const isActive = currentSong?.id === song?.id;

  const handlePlay = async (e) => {
    e.stopPropagation();
    if (songList && songList.length > 0) {
      await useStore.getState().playFromList(songList, index);
    } else {
      await useStore.getState().playSong(song, index);
    }
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete?.(song?.id);
  };


  const handleNav = (e, path) => {
    e.stopPropagation(); 
    if (disableNav) return;
    navigate(path);
  };

  return (
    <>
      <div 
        className="song-card flex-row clickable" 
        ref={setNodeRef} 
        style={style}
        onDoubleClick={handlePlay}
        onClick={() => onCardClick?.(song)}
      >
        <img
          src={imgSrc}
          alt={song?.name}
          onError={(e) => (e.currentTarget.src = songAlternative)}
          className="song-card-cover"
          onClick={(e) => handleNav(e, `/catalog/album/${song?.albumId}`)}
        />

        <div className="song-info">
          <div 
            className={`song-name ${isActive ? "active" : ""}`} 
            onClick={(e) => handleNav(e, `/song/${song?.id}`)}
          >
            {song?.name}
          </div>
          <div 
            className="song-artist" 
            onClick={(e) => handleNav(e, `/user/artist/${song?.artistId || song?.ownerId}`)}
          >
            {song?.artist || song?.ownerName || t("Unknown Artist")} 
          </div>
        </div>



        {editMode && (
          <>
            <button className="glass-button danger" onClick={handleDelete}>
              <X />
            </button>
            <div
              className="icon-action"
              {...attributes}
              {...listeners}
              onClick={(e) => e.stopPropagation()}
              role="button"
            >
              <Menu />
            </div>
          </>
        )}

        <div 
          className="right" 
          style={{ position: "relative", display: "flex", alignItems: "center" }}
        >
          <div
            className="icon-action"
            onClick={(e) => {
              e.stopPropagation();
              setOpen((p) => !p);
            }}
            role="button"
          >
            <Ellipsis />
          </div>

          <UniversalMenu
            open={open}
            onClose={() => setOpen(false)}
            items={[
              { label: t("Add to playlist"), onClick: () => setShowPlaylistModal(true) },
              { label: t("Remove from playlist"), danger: true, onClick: () => onDelete?.(song.id) },
              { label: t("Add to queue"), onClick: () => useStore.getState().addToQueue(song) },
              { label: t("Add to favourite songs"), onClick: () => postSongToPage?.(song.id) },
            ]}
          />
        </div>
      </div>

      {showPlaylistModal && (
        <AddSongToPlaylistModal song={song} onClose={() => setShowPlaylistModal(false)} />
      )}
    </>
  );
}