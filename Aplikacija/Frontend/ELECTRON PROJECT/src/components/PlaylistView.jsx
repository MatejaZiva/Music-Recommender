import "../styles/index.css";
import { useParams, useNavigate } from "react-router-dom";
import useStore from "../store/store";






export default function PlaylistView() {
  const { playlistId } = useParams();
  const navigate = useNavigate();

  const currentSong = useStore((s) => s.currentSong);
  const setCurrentSong = useStore((s) => s.setCurrentSong);

  const playlist = mockPlaylists.find(
    (p) => p.id === Number(playlistId)
  );

  if (!playlist) return <div>Playlist not found</div>;

  return (
    <div className="album-view"> 

      {/* HEADER */}
      <div className="album-header">
        <img
          src={playlist.cover}
          alt={playlist.name}
          className="album-view-cover"
        />

        <div className="album-header-info">
          <h1>{playlist.name}</h1>
          <h3
            className="clickable"
            onClick={() => navigate(`/user/${playlist?.ownerId}`)}
          >
            {playlist.owner}
          </h3>
        </div>
      </div>

      <div className="songs-list">
        {playlist.songs.map((song, index) => (
          <div
            className="song-card"
            key={song.id}
            onDoubleClick={() =>
              setCurrentSong(song, index)
            }
          >
            <div className="song-number">{index + 1}</div>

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

              <div className="song-artist">{song.artist}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}