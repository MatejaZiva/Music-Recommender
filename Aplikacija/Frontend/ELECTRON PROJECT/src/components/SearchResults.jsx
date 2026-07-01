console.log("RENDER SEARCH RESULTS");
import { useSearchParams } from "react-router-dom";
import "../styles/index.css";
import { useEffect, useState } from "react";
import { apiFetch } from "../api/apiClient";
import { useNavigate } from "react-router-dom";
import SongCard from "./reusable/SongCard";
import CatalogCard from "./reusable/CatalogCard";
import UserCard from "./reusable/UserCard"
export default function SearchResults({query, section}) {
    const [results, setResults] = useState({
  songs: [],
  albums: [],
  users: [],
  playlists: []
});
    const [error, setError] = useState(null);
    const [errorFlags, setErrorFlags] = useState(null);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState({
  songs: true,
  albums: true,
  users: true,
  playlists: true
});
    const navigate = useNavigate();
    const maxResults = 2; // Maximum number of results to display for each category
    const LOAD_LIMIT = 2; // Number of additional results to load when "Show More" is clicked
    //loadMore function
    const loadMore = async (type) => {
  const list = results[type];

  if (!list.length || !hasMore[type]) return;

  const lastItem = list[list.length - 1] ;
  if (!lastItem?.id || !lastItem?.name) return;

  const url = `https://192.168.1.30:3000/search/more/${type}/${lastItem.nameRank}/${encodeURIComponent(lastItem.popularity)}/${lastItem.id}?name=${encodeURIComponent(query)}`;

  //jedino user nema i artist
  //user i 
  console.log("LOAD MORE URL NIGGA:", url);

  const res = await apiFetch(url);

  const text = await res.text();
  console.log("RAW RESPONSE:", text);

  let data = null;
  try {
    data = JSON.parse(text);
  } catch (e) {
    console.log("JSON PARSE FAILED:", text);
    return;
  }

  console.log("PARSED:", data);

  if (!res.ok) {
    console.log("ERROR FLAGS:", data);
    setErrorFlags(data);
    return;
  }

  setErrorFlags(null);

  const newItems = Array.isArray(data) ? data : [];

  if (newItems.length === 0) {
    setHasMore(prev => ({ ...prev, [type]: false }));
    return;
  }

  if (newItems.length < LOAD_LIMIT) {
    setHasMore(prev => ({ ...prev, [type]: false }));
  }

  setResults(prev => ({
    ...prev,
    [type]: [...prev[type], ...newItems]
  }));
};

const getErrorMessage = (flags) => {
  if (!flags) return null;

  if (flags.lengthLong) 
    {
      console.log("Query is too long!!");
      return "Query is too long";
    }
  if (flags.invalidCharacters) 
    {
      console.log("Query contains invalid characters")
      return "Query contains invalid characters";
    }
  console.log("Unknown search error")

  return "Unknown search error";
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
               console.log("RRRRAW BACKEND RESPONSE:", text);
                //

                let data;
                try {
                    data = text ? JSON.parse(text) : null;
                } catch (e) {
                    console.error("Invalid JSON:", text);
                    data = null;
                }
                console.log("PPPPARSED DATA:", data);
                console.log("QUERY:", query);
               
               
                const isError =
                  data?.lengthLong !== undefined ||
                  data?.invalidCharacters !== undefined;

                if (!res.ok || isError) {
                  setErrorFlags(data);
                  setResults({ songs: [], albums: [], users: [], playlists: [] });
                  setLoading(false);
                  return;
                }

                setErrorFlags(null);
                setResults(data);

                setHasMore({
                  songs: (data.songs?.length ?? 0) >= LOAD_LIMIT,
                  albums: (data.albums?.length ?? 0) >= LOAD_LIMIT,
                  users: (data.users?.length ?? 0) >= LOAD_LIMIT,
                  playlists: (data.playlists?.length ?? 0) >= LOAD_LIMIT
                });
            } catch (error) {
                console.error("Search failed", error);
                setError("Failed to fetch search results");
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
      {errorFlags && (
  <div className="error">
    {getErrorMessage(errorFlags)}
  </div>
)}
      <h3 className="songs-list">Songs</h3>
      <div className="songs-list">
    {results.songs.map((song, i) => (
  <SongCard key={song.id} song={song} index={i} />
))}
      {hasMore.songs && (
    <button className="glass-button" onClick={() => loadMore("songs")}>
        Show more
    </button>
    )} </div>

      <h3>Albums</h3>
      <div className="catalog-grid">
      {results.albums.map(album => (
  <CatalogCard key={album.id} item={album} type="album" />
))}
</div>
      {hasMore.albums && (
        <button className="glass-button" onClick={() => loadMore("albums")}>
          Show More
        </button>
      )}

      <h3>Users</h3>
      <div className="users-grid">
        {console.log("nesto", results)}
  {results.standardUsers?.map(user => (
    <UserCard key={user.id} user={user} />
  ))}
</div>
      {hasMore.users && (
        <button className="glass-button" onClick={() => loadMore("users")}>
          Show More
        </button>
      )}

            <h3>Artists</h3>
      <div className="users-grid">
        {console.log("nesto", results)}
  {results.artists?.map(artist => (
    <UserCard key={artist.id} user={artist} />
  ))}
</div>
      {hasMore.artists && (
        <button className="glass-button" onClick={() => loadMore("artists")}>
          Show More
        </button>
      )}

      <h3>Playlists</h3>
      <div className="catalog-grid">

      {results.playlists.map(playlist => (
  <CatalogCard key={playlist.id} item={playlist} type="playlist" />
))} </div>
      {hasMore.playlists && (
        <button className="glass-button" onClick={() => loadMore("playlists")}>
          Show More
        </button>
      )}

    </div>
  );
}
