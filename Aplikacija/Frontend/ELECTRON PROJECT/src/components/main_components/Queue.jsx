import { useNavigate } from "react-router-dom";
import useStore from "../../store/store";
import SongCard from "../reusable/SongCard"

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
          // DODATO: key je sada kombinacija ID-ja i pozicije (npr. "64-0", "64-1")
          <div key={`${song?.id}-${index}`} onDoubleClick={() => playSong(song, index)}>
            
            <SongCard
              song={song}
              index={index}
              compact={true}
            />

            <button
              className="right glass-button"
              onClick={(e) => {
                e.stopPropagation();
                // DODATO: Sada prosleđujemo INDEX (poziciju), a ne ID
                deleteFromQueue(index);
              }}
            >
              x
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}