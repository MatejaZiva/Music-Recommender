import useStore from "../../store/store";
import { useState, useRef, useEffect } from "react";
export default function SongCard({ song, index }) {
  const currentSong = useStore((s) => s.currentSong);
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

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
      <img src={song.pictureLocation} alt={song.name} />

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
        
        <div>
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

  
    </>
  );
}