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
export default function SongCard({ songList, song, index, editMode, onDelete }) {
  const navigate = useNavigate();
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: song?.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const currentSong = useStore((s) => s.currentSong);
  const isPlaying = useStore((s) => s.isPlaying);

  const [open, setOpen] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);

  const imgSrc = getImageUrl(song?.pictureLocation) || songAlternative;
  const isActive = currentSong?.id === song?.id;

  const handlePlay = async (e) => {
    e.stopPropagation();
    
    // Proveravamo da li komponenta ima pristup celoj listi u kojoj se nalazi
    if (songList && songList.length > 0) {
      await useStore.getState().playFromList(songList, index);
    } else {
      // Fallback ako je u pitanju pojedinačna pesma (npr. u Queue ili Search)
      await useStore.getState().playSong(song, index);
    }
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete?.(song?.id);
  };

  return (
    <>
      <div 
        className="song-card flex-row clickable" 
        ref={setNodeRef} 
        style={style}
        onDoubleClick={handlePlay}
      >
    
        <img
          src={imgSrc}
          alt={song?.name}
          onError={(e) => (e.currentTarget.src = songAlternative)}
          className="song-card-cover"
          onClick={() => navigate(`/catalog/album/${song?.albumId}`)}
          />
      

        <div className="song-info">
          <div className={`song-name ${isActive ? "active" : ""}`} onClick={() => navigate(`/song/${song?.id}`)}>
            {song?.name}
          </div>
          <div className="song-artist" onClick={() => navigate(`/user/artist/${song?.artistId || song?.ownerId}`)}>{song?.artist || song?.ownerName || "Unknown Artist"} </div>
        </div>

        {/* MENU */}
        <div
          className="right icon-action"
          onClick={(e) => {
            e.stopPropagation();
            setOpen((p) => !p);
          }}
          role="button"
        >
          <Ellipsis />
        </div>

        {/* DELETE + DRAG (EDIT MODE) */}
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

        <UniversalMenu
          open={open}
          onClose={() => setOpen(false)}
          items={[
            {
              label: "Add to playlist",
              onClick: () => setShowPlaylistModal(true),
            },
            {
              label: "Remove from playlist",
              danger: true,
              onClick: () => onDelete?.(song.id),
            },
            {
              label: "Add to queue",
              onClick: () => useStore.getState().addToQueue(song),
            },
            {
              label: "Add to favourite songs",
              onClick: () => postSongToPage?.(song.id),
            },
          ]}
        />
      </div>

      {showPlaylistModal && (
        <AddSongToPlaylistModal
          song={song}
          onClose={() => setShowPlaylistModal(false)}
        />
      )}
    </>
  );
}