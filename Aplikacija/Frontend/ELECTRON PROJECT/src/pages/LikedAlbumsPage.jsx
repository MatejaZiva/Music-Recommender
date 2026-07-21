import { useEffect, useState } from 'react';
import useStore from '../store/store';
import CatalogCard from '../components/reusable/CatalogCard'; 
import { getLikedAlbums } from '../api/albumApi'; 
import { useTranslation } from "react-i18next";
const LikedAlbumsPage = () => {
  const [albums, setAlbums] = useState([]);
  const user_id = useStore(state => state.user?.id);
  const {t} = useTranslation(); 

useEffect(() => {
    if (!user_id) return;

    getLikedAlbums()
      .then((res) => res.json())
      .then((data) => {

        const albumsArray = Object.values(data); 
        
        ("Sada je niz:", albumsArray); 
        setAlbums(albumsArray);
      })
      .catch((err) => {
        console.error("Greška:", err);
      });
  }, [user_id]);  
  return (
    <>
              <p 
          className="gold-text-glow section-title" 
          style={{ fontSize: "40px", marginLeft: "20px", marginBottom: "20px", marginTop: "15px" }}
        >
          {t("Liked Albums").toUpperCase()}
        </p>
    <div style={{ display: "flex", flexDirection: "column", gap: "20px", padding: "20px" }}>

      {albums.length === 0 ? (
        <p className="section-title" style={{ fontSize: 16 }}>
          {t("No liked albums to display.")}
        </p>
      ) : (
        <div className="playlist-list">
           {albums?.map((album) => (
             <CatalogCard 
              key={album.id} 
              item={album} 
              type="album" 
            />
          ))} 
        </div>
      )}
    </div>
             </>
  );
};

export default LikedAlbumsPage;