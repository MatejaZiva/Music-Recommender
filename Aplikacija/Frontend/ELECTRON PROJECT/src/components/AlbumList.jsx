import { musicRepository } from "../repositories/musicRepository";
import React, { useState, useEffect } from "react";
import useStore from "../store/store";


export default function AlbumList() {
const [albums, setAlbums] = useState(musicRepository.getAlbums());
useEffect(() => {
  const interval = setInterval(() => {
    setAlbums([...musicRepository.getAlbums()]);
  }, 300);

  return () => clearInterval(interval);
}, []);
  const setCurrentAlbum = useStore((s) => s.setCurrentAlbum);

  return (
    <div>
      {albums.map(album => (
        <div key={album.id}>
          <button className="glass-button" onClick={() => setCurrentAlbum(album)}>
            {album.name}
          </button>
        </div>
      ))}
    </div>
  );
}