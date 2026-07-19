import "../styles/index.css";
import { mockAlbums } from "../a_mockery/album/mockAlbums";
import { useParams } from "react-router-dom";
import useStore from "../store/store";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function AlbumView() {
  
  
  const {t} = useTranslation();
    const currentSong = useStore((s) => s.currentSong);
    const setCurrentSong = useStore((s) => s.setCurrentSong);
    const navigate = useNavigate();
    const {albumId} = useParams();   

    const album = mockAlbums.find(a => a.id === Number(albumId));

    if (!album) return  <div>{t("Album not found")}</div>

    return (
    <div className="album-view">

  <div className="album-header">
    <img
      src={album.cover}
      alt={album.name }
      className="album-view-cover"
    />

    <div className="album-header-info">
      <h1>{album.name}</h1>
      <h3 className = "clickable" onClick={() => navigate(`/user`)}>{album.artist}</h3>
    </div>
  </div>

  <div className="songs-list">
    {album.songs.map((song, index) => (
      <div
        className="song-card"
        key={song.id}
        onDoubleClick={() => { (song); setCurrentSong(song, index)}}
      >
        <div className="song-number">
          {index + 1}
        </div>

        <div className="song-info">
          <div className="song-name clickable" onClick={() => navigate(`/song/${song.id}`)}           
          style=
          {{
            color:
              currentSong?.id === song.id
                ? "rgb(15,196,173)"
                : "white",
          }}>
            {song.name}
            
          </div>

          <div className="song-artist">
            {song.artist}
          </div>
        </div>
      </div>
    ))}
  </div>

</div>
  );
}

      
         