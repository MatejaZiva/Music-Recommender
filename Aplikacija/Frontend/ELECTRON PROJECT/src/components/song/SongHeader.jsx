import "../../styles/index.css";
import { mockAlbums } from "../../a_mockery/album/mockAlbums";
import { useNavigate } from "react-router-dom";
import useStore from "../../store/store";

//znaci cover, name pesme, album, artist
export default function SongHeader({ song }) {
const navigate = useNavigate();
const currentSong = useStore((s) => s.currentSong);
const setCurrentSong = useStore((s) => s.setCurrentSong);

 return (
    <div className="song-header">
      <div
        className="song-header-card"
       // onClick={() => navigate(`/albumview/${song.albumId}`)}
      >
        <img
          src={song.albumCover}
          alt={song.albumName}
          className="song-cover"
        />
        <div className="song-info">
          <div className="song-title">
            {song.name}
          </div>

          <div className="song-meta">
            <span>{song.artist}</span>
            <span>•</span>
            <span>{song.albumName}</span>
            <span>•</span>
            <span>{song.views.toLocaleString()} views</span>
            <span>•</span>
            <button className="glass-button"
            id = {song.id}
             onClick={() => setCurrentSong(song, 0)}>Play</button>
          </div>
        </div>
        </div>
      </div>
  );
}