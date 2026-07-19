import useStore from "../../store/store";
import { X } from "lucide-react";
import songAlternative from "../../assets/songAlternative.jpg";
import { useImageUrl } from "../../utils/useImageUrl";
import { useTranslation } from "react-i18next";

function QueueItem({ song, index }) {
  const { t } = useTranslation();
  const deleteFromQueue = useStore((s) => s.deleteFromQueue);
  const playQueueSong = useStore((s) => s.playQueueSong);
  
  const imgSrc = useImageUrl(song?.pictureLocation) || songAlternative;

  return (
    <div 
      className="queue-item"
      onDoubleClick={() => playQueueSong(index)}
    >
      <img src={imgSrc} alt={song?.name} className="queue-cover" />
      
      <div className="queue-info">
        <div className="queue-name">{song?.name}</div>
        <div className="queue-artist">{song?.artist || song?.ownerName || t("Unknown Artist")}</div>
      </div>

      <button
        className="queue-delete-btn"
        onClick={(e) => {
          e.stopPropagation();
          deleteFromQueue(index);
        }}
        title={t("Remove from queue")}
      >
        <X size={20} color="currentColor" strokeWidth={2.5} />
      </button>
    </div>
  );
}

export default function Queue() {
  const queue = useStore((s) => s.queue);
  const { t } = useTranslation();

  return (
    <div className="queue-container">
      {queue.length === 0 ? (
        <div style={{ textAlign: "center", color: "#aaa", marginTop: "20px" }}>
          {t("Queue is empty")}
        </div>
      ) : (
        <div className="songs-list">
          {queue.map((song, index) => (
            <QueueItem 
              key={`${song?.id}-${index}`} 
              song={song} 
              index={index} 
            />
          ))}
        </div>
      )}
    </div>
  );
}