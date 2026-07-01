import CatalogCard from "../reusable/CatalogCard";

export default function Albums({ albums = [] }) {


  return (
    <div className="album-container">
        <h1 className="section-title">Albums</h1>
        <div className="playlist-list">
          {albums.map((album) => (
            <CatalogCard key={album.id} item={album} type="album" />
          ))}
        </div>
    </div>
  );
}
