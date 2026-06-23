import { useNavigate } from "react-router-dom";
import useStore from "../../store/store";
export default function Queue() {
  const navigate = useNavigate();

  const queue = useStore((s) => s.queue);
  const currentSong = useStore((s) => s.currentSong);
  const playSong = useStore((s) => s.playSong);
  const deleteFromQueue = useStore((s) => s.deleteFromQueue);
    return (
    <div className="queue-container">
      <div className="songs-list">
        {queue.map((song, index) => (
          <div
            className="song-card"
            key={song.id}
            onDoubleClick={() => playSong(song, index)}
          >
            <div className="song-number">
              {index + 1}
            </div>

            <div className="song-info">
              <div
                className="song-name clickable"
                onClick={() => navigate(`/song/${song.id}`)}
                style={{
                  color:
                    currentSong?.id === song.id
                      ? "rgb(15,196,173)"
                      : "white",
                }}
              >
                {song.name}
              </div>

              <div className="song-artist">
                {song.artist}
              </div>
              <button className="right" onClick={(e) => {e.stopPropagation(); deleteFromQueue(song.id)}}>x</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}