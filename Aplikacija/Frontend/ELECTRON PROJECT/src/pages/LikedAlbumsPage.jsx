import { useEffect, useState } from 'react';
import useStore from '../store/store';
import CatalogCard from '../components/reusable/CatalogCard'; // Prilagodi putanju ako je potrebno
import { getLikedAlbums } from '../api/albumApi'; // Prilagodi putanju gde se nalazi tvoja funkcija

const LikedAlbumsPage = () => {
  const [albums, setAlbums] = useState([]);
  const user_id = useStore(state => state.user?.id);
  // Ako želiš da se lista osvežava automatski (opciono)
  // const likedVersion = useStore(s => s.likedVersion); 

useEffect(() => {
    if (!user_id) return;

    getLikedAlbums()
      .then((res) => res.json())
      .then((data) => {
        console.log("Stiglo:", data); 

        // OVO JE KLJUČNA IZMENA:
        const albumsArray = Object.values(data); 
        
        console.log("Sada je niz:", albumsArray); // Ovo će biti [{id: 75...}, {id: 74...}]
        setAlbums(albumsArray);
      })
      .catch((err) => {
        console.error("Greška:", err);
      });
  }, [user_id]);  
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px", padding: "20px" }}>
      <h1 className="section-title" style={{ fontSize: 24 }}>
        Liked Albums
      </h1>

      {albums.length === 0 ? (
        <p className="section-title" style={{ fontSize: 16 }}>
          No liked albums to display.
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
  );
};

export default LikedAlbumsPage;