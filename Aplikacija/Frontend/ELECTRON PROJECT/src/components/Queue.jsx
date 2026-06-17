import useStore from "../store/store";

export default function Queue() {
  const queue = useStore((s) => s.queue);
  const currentAlbum = useStore((s) => s.currentAlbum);

  const setCurrentSong = useStore((s) => s.setCurrentSong);
  const deleteFromQueue = useStore((s) => s.deleteFromQueue);
  const currentSong = useStore((s) => s.currentSong);

  // 👉 KLJUČNA LOGIKA
  const songsToRender = currentAlbum?.songs ?? queue;

  return (
    <div className="queue-container">
      {songsToRender.map((song, index) => (
        <div
          key={song.id}
          style={{
            color:
              currentSong?.id === song.id
                ? "rgb(15,196,173)"
                : "white",
          }}
        >
          <button
            onClick={() => {
              setCurrentSong(song, index);
              console.log("Ova pesma:", song);
            }}
          >
            play
          </button>

          {song.name}

          <button onClick={() => deleteFromQueue(song.id)}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}