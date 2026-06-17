import { useSearchParams } from "react-router-dom";
import "../styles/index.css";
import { useEffect, useState } from "react";
import { apiFetch } from "../api/apiClient";
import { useNavigate } from "react-router-dom";
export default function SearchResults({query, section}) {
    const [results, setResults] = useState({
  songs: [],
  albums: [],
  users: [],
  playlists: []
});
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState({
  songs: true,
  albums: true,
  users: true,
  playlists: true
});
    const navigate = useNavigate();
    const maxResults = 2; // Maximum number of results to display for each category
   
    //loadMore function
    const loadMore = async (type) => {
  const list = results[type];

  if (!list.length || !hasMore[type]) return;

  const lastId = list[list.length - 1].id;
  if (!list.length || !hasMore[type]) return;
  const lastItem = list[list.length - 1];
  if (!lastItem?.id || !lastItem?.name) return;
  
  const url = `https://192.168.1.30:3000/search/more/${type}/${lastItem.id}/${encodeURIComponent(lastItem.name)}?name=${encodeURIComponent(query)}`;
  console.log("LOAD MORE URL:", url);
  const res = await apiFetch(url);

  const text = await res.text();
  const data = JSON.parse(text);
  console.log("RAW RAW RESPONSE TEXT:", text);
  console.log("PAR PARSED DATA:", data);


  const newItems = Array.isArray(data) ? data : [];
  if (newItems.length < maxResults) {
  setHasMore(prev => ({
    ...prev,
    [type]: false
  }));
}

  if (newItems.length === 0) {
    setHasMore(prev => ({ ...prev, [type]: false }));
    return;
  }

  setResults(prev => ({
    ...prev,
    [type]: [...prev[type], ...newItems]
  }));
};
   
   
   
    useEffect(() => {
        if (!query || query.length < 3) return;
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await apiFetch(
                    `https://192.168.1.30:3000/search/global?name=${encodeURIComponent(query)}`
                );
                //za log
                const text = await res.text();
               console.log("RAW BACKEND RESPONSE:", text);
                //

                let data;
                try {
                    data = text ? JSON.parse(text) : null;
                } catch (e) {
                    console.error("Invalid JSON:", text);
                    data = null;
                }
//
                setResults(data || { songs: [], albums: [], users: [], playlists: [] });
                setHasMore({
                  songs: data.songs?.length === maxResults,
                  albums: data.albums?.length === maxResults,
                  users: data.users?.length === maxResults,
                  playlists: data.playlists?.length === maxResults
                });
            } catch (error) {
                console.error("Search failed", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [query, section]);

    if (loading) return <div>Loading...</div>

    if (!results) return null;
  return (
    <div>
      <h2>Search Results for: {query}</h2>
     
      <h3 className="songs-list">Songs</h3>
      {results.songs?.map(song => (
        <div key={song.id} className="song-card clickable">
            {song.name}, {song.pictureLocation}
            <audio controls src={`https://192.168.1.30:3000/static/${song.songLocation}`} alt="No found" />
            </div>
      ))}
      {hasMore.songs && (
    <button onClick={() => loadMore("songs")}>
        Show more
    </button>
    )}

      <h3>Albums</h3>
      {results.albums?.map(album => (
        <div key={album.id}>{album.name} , {album.pictureLocation}</div>
      ))}
      {hasMore.albums && (
        <button onClick={() => loadMore("albums")}>
          Show More
        </button>
      )}

      <h3>Users</h3>
      {results.users?.map(user => (
        <div key={user.id}>{user.name}</div>
      ))}
      {hasMore.users && (
        <button onClick={() => loadMore("users")}>
          Show More
        </button>
      )}

      <h3>Playlists</h3>
      {results.playlists?.map(playlist => (
      <div key={playlist.id}>
        {playlist.name} {playlist.playlistLocation ? `(${playlist.playlistLocation})` : ""}
      </div>
      ))}
      {hasMore.playlists && (
        <button onClick={() => loadMore("playlists")}>
          Show More
        </button>
      )}

    </div>
  );
}
