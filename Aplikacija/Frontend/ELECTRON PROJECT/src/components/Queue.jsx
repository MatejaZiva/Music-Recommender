import { useNavigate } from "react-router-dom";
import useStore from "../store/store";

export default function Queue() {
  const navigate = useNavigate();
  const queue = useStore((s) => s.queue);
  const currentSong = useStore((s) => s.currentSong);
  const playSong = useStore((s) => s.platySong);

  return (
    <div className="queue-container">
      {/* <div className="song-list">
      {queue.map((song, index) => (
        <div
          key={song.id}
          className="song-card"
          onDoubleClick={() => playSong(song, index)}
          style={{
            color:
              currentSong?.id === song.id
                ? "rgb(15,196,173)"
                : "white",
          }}
        >
          <button className="glass-button"
            onClick={() => {
              setCurrentSong(song, index);
              console.log("Ova pesma:", song);
            }}
          >
            play
          </button>

          {song.name}

          <button className="glass-button" onClick={() => deleteFromQueue(song.id)}>
            Delete
          </button>
        </div>
      ))}
    </div> */}
    </div>
  );
}