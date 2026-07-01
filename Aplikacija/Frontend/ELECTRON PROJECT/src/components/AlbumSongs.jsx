import useStore from "../store/store";


export default function AlbumSongs() {
  const currentAlbum = useStore((s) => s.currentAlbum);
  const setCurrentSong = useStore((s) => s.setCurrentSong);

  if (!currentAlbum) return null;

  return (
    <div className = "album-songs">
      <h3>{currentAlbum.name}</h3>

      {currentAlbum.songs.map(song => (
        <div key={song.id}>
          <button className="glass-button" onClick={() => setCurrentSong(song)}>
            ▶ play
          </button>

          {song.name}
        </div>
      ))}
    </div>
  );
}