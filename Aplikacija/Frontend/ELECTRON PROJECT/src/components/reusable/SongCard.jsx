import useStore from "../../store/store";
import { useState, useRef, useEffect } from "react";
import songAlternative from "../../assets/songAlternative.jpg"
import getImageUrl from "../../utils/getImageUrl";
import AddSongToPlaylistModal from "../AddSongToPlaylistModal";
export default function SongCard({ song, index /*,isOwner*/}) {
  const currentSong = useStore((s) => s.currentSong);
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const imgSrc = getImageUrl(song.pictureLocation) || songAlternative;
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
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
    <div className="song-card clickable">
        <img src={imgSrc} alt={song.name}
            onError={(e) => e.currentTarget.src = songAlternative}
            className="song-card-cover"/>

      <div className="song-info">
        <div
          className="song-name"
          style={{ color: isActive ? "rgb(15,196,173)" : "white" }}
        >
          {song.name}
        </div>

        <div className="song-artist">{song.artist}</div>
      </div>

      <button onClick={handlePlay}>▶ Play</button>
      <button>Like</button>
      <button className = "right"
      onClick={(e) => {
        e.stopPropagation();
        setOpen((prev) => !prev);
      }}>
        Options</button>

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