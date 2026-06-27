import useStore from "../../store/store";
import { useState, useRef, useEffect } from "react";
import songAlternative from "../../assets/songAlternative.jpg"
import getImageUrl from "../../utils/getImageUrl";
import AddSongToPlaylistModal from "../AddSongToPlaylistModal";
import { Star, Play, Pause, CircleEllipsis } from "lucide-react";
export default function SongCard({ song, index, compact /*,isOwner*/}) {
  const currentSong = useStore((s) => s.currentSong);

  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const imgSrc = getImageUrl(song.pictureLocation) || songAlternative;
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const isPlaying = useStore((s) => s.isPlaying);

  //HANDLE CLICK OUTSIDE
  useEffect(() => {
  const handleClickOutside = (e) => {
    if (
      menuRef.current &&
      !menuRef.current.contains(e.target)
    ) {
      setOpen(false);
    }
  };

  document.addEventListener("click", handleClickOutside);

  return () => {
    document.removeEventListener("click", handleClickOutside);
  };
}, []);

  const isActive = currentSong?.id === song.id;

  const handlePlay = async (e) => {
    e.stopPropagation();

    // sve ide u store
    await useStore.getState().playSong(song, index);
  };

  return (
    <>
<div className={`song-card clickable ${compact ? "compact" : ""}`}>        <img src={imgSrc} alt={song.name}
            onError={(e) => e.currentTarget.src = songAlternative}
            className="song-card-cover"/>

      <div className="song-info">
        <div
    className={`song-name ${isActive ? "active" : ""}`}
>
    {song.name}
</div>

        <div className="song-artist">{song.artist}</div>
      </div>

      <button className="glass-button" onClick={handlePlay}>
        {isPlaying && currentSong?.id === song.id ? <Pause/> : <Play/>}
      </button>
      <button className = "right glass-button"
      onClick={(e) => {
        e.stopPropagation();
        setOpen((prev) => !prev);
      }}>
        <CircleEllipsis/></button>

    {/* CONTEXT MENU SE POJAVLJUJE */}
    {open && (
      <div className="context-menu" ref={menuRef}
      onClick={(e) => e.stopPropagation()}>
        
        <div onClick={(e) => {
    e.stopPropagation();
    setShowPlaylistModal(true);
    setOpen(false);
  }}>
          Add to playlist
        </div>

        <div>
          Remove from playlist
        </div>

        <div
        onClick={(e) => {
          e.stopPropagation();
          useStore.getState().addToQueue(song);
          setOpen(false);
        }}>
          Add to queue
        </div>
      </div>

    )}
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