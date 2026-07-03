import "../styles/index.css";
import { useParams, useNavigate } from "react-router-dom";
import useStore from "../store/store";

// privremeno mock (kasnije backend)

const playlist1 = new Playlist({
    id: 1,
    name: "playlist1",
    owner: "owner1",
    cover: "https://i.scdn.co/image/ab67616d0000b273b1d9c2e5b4f9e1a2c6a6c9d2",
    date: "2022-01-01",
    songs: [song1, song2],
})

const song1 = new Song({
    id: 1,
    name: "All Apologies",
    artist: "Nirvana",
    album: "In Utero",
    genre: "Rock",
    url: "/songs/song1.mp3",
    cover: cover1
})

const song2 = new Song({
    id: 2,
    name: "Dumb",
    artist: "Nirvana",
    album: "In Utero",
    genre: "Rock",
    url: "/songs/song2.mp3",
    cover: cover1
})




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
    <div className="album-view"> {/* reuse style 👇 */}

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

      {/* SONGS */}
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