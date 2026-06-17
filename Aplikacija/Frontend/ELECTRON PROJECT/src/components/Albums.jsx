import "../styles/index.css";
import { mockAlbums } from "../a_mockery/album/mockAlbums";
import { useNavigate } from "react-router-dom";

export default function Albums({ albums = [] }) {
const navigate = useNavigate();

  return (
    <div className="albums-container">
      {mockAlbums.map((album) => (
        <div className="album-card" key={album.id} onClick={() => navigate(`/albumview/${album.id}`)}>
          <img
            src={album.cover}
            alt={album.name}
            className="album-cover"
            />

            <div className="album-info">
              <div className="album-name">{album.name}</div>
              <div className="album-artist">{album.artist}</div>
            </div>
        </div>
      ))}
    </div>
  );
}