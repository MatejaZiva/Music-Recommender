console.log("RENDER SEARCH RESULTS");
import { useSearchParams } from "react-router-dom";
import "../styles/index.css";
import { useEffect, useState } from "react";
import { apiFetch } from "../api/apiClient";
import { useNavigate } from "react-router-dom";
import SongCard from "./reusable/SongCard";
import CatalogCard from "./reusable/CatalogCard";
import UserCard from "./reusable/UserCard";

export default function SearchResults({ query, section }) {
  // ISPRAVKA: Usklađeno sa standardUsers i artists koje mapiraš dole u JSX-u
  const [results, setResults] = useState({
    songs: [],
    albums: [],
    standardUsers: [],
    artists: [],
    playlists: [],
  });

  const [error, setError] = useState(null);
  const [errorFlags, setErrorFlags] = useState(null);
  const [loading, setLoading] = useState(false);

  // ISPRAVKA: Dodati standardUsers i artists za loadMore logiku
  const [hasMore, setHasMore] = useState({
    songs: true,
    albums: true,
    standardUsers: true,
    artists: true,
    playlists: true,
  });

  const navigate = useNavigate();
  const LOAD_LIMIT = 2; // Broj dodatnih rezultata kada se klikne "Show More"

  const isTagSearch = query ? query.includes("#") : false;

  const loadMore = async (type) => {
    const list = results[type];

    if (!list.length || !hasMore[type]) return;

    const lastItem = list[list.length - 1];
    if (!lastItem?.id || !lastItem?.name) return;

    const url = `https://192.168.1.30:3000/search/more/${type}/${lastItem.nameRank}/${encodeURIComponent(
      lastItem.popularity,
    )}/${lastItem.id}?name=${encodeURIComponent(query)}`;

    console.log("LOAD MORE URL:", url);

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

    if (!res.ok) {
      setErrorFlags(data);
      return;
    }

    setErrorFlags(null);

    const newItems = Array.isArray(data) ? data : [];

    if (newItems.length === 0) {
      setHasMore((prev) => ({ ...prev, [type]: false }));
      return;
    }

    if (newItems.length < LOAD_LIMIT) {
      setHasMore((prev) => ({ ...prev, [type]: false }));
    }

    setResults((prev) => {
      const merged = [...prev[type], ...newItems];

      const unique = Array.from(
        new Map(merged.map((item) => [item.id, item])).values(),
      );

      return {
        ...prev,
        [type]: unique,
      };
    });
  };

  const getErrorMessage = (flags) => {
    if (!flags) return null;
    if (flags.lengthLong) return "Query is too long";
    if (flags.invalidCharacters) return "Query contains invalid characters";
    return "Unknown search error";
  };

  useEffect(() => {
    if (!query || query.length < 3) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        // Dinamičko prepoznavanje rute u zavisnosti da li ima '#' u query-ju
        let fetchUrl = `https://192.168.1.30:3000/search/global?name=${encodeURIComponent(query)}`;

        if (isTagSearch) {
          fetchUrl = `https://192.168.1.30:3000/search/tag?searchTag=${encodeURIComponent(query)}`;
        }

        const res = await apiFetch(fetchUrl);
        const data = await res.json();

        const isError =
          data?.lengthLong !== undefined ||
          data?.invalidCharacters !== undefined;

        if (!res.ok || isError) {
          setErrorFlags(data);
          setResults({
            songs: [],
            albums: [],
            standardUsers: [],
            artists: [],
            playlists: [],
          });
          setHasMore({
            songs: false,
            albums: false,
            standardUsers: false,
            artists: false,
            playlists: false,
          });
          setLoading(false);
          return;
        }

        setErrorFlags(null);

        if (isTagSearch) {
          const user = Array.isArray(data) ? data[0] : data;

          let formattedResults = {
            songs: [],
            albums: [],
            standardUsers: [],
            artists: [],
            playlists: [],
          };

          if (user) {
            if (user.role === "artist" || user.isArtist) {
              formattedResults.artists = [user];
            } else {
              formattedResults.standardUsers = [user];
            }
          }

          setResults(formattedResults);

          setHasMore({
            songs: false,
            albums: false,
            standardUsers: false,
            artists: false,
            playlists: false,
          });
        } else {
          // Standardna obrada za globalni search
          setResults({
            songs: data.songs || [],
            albums: data.albums || [],
            standardUsers: data.standardUsers || [],
            artists: data.artists || [],
            playlists: data.playlists || [],
          });

          setHasMore({
            songs: (data.songs?.length ?? 0) >= LOAD_LIMIT,
            albums: (data.albums?.length ?? 0) >= LOAD_LIMIT,
            standardUsers: (data.standardUsers?.length ?? 0) >= LOAD_LIMIT,
            artists: (data.artists?.length ?? 0) >= LOAD_LIMIT,
            playlists: (data.playlists?.length ?? 0) >= LOAD_LIMIT,
          });
        }
      } catch (error) {
        console.error("Search failed", error);
        setError("Failed to fetch search results");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [query, section, isTagSearch]);

  if (loading) return <div>Loading...</div>;
  if (!results) return null;

  return (
    <div>
      <h2>Search Results for: {query}</h2>

      {errorFlags && <div className="error">{getErrorMessage(errorFlags)}</div>}

      {/* AKO NIJE TAG PRETRAGA, PRIKAZUJEMO PESME */}
      {!isTagSearch && (
        <>
          <h3 className="songs-list">Songs</h3>
          <div className="songs-list">
            {results.songs.map((song, i) => (
              <SongCard key={song.id} song={song} index={i} />
            ))}
          </div>
          {hasMore.songs && (
            <button className="glass-button" onClick={() => loadMore("songs")}>
              Show more
            </button>
          )}

          <h3>Albums</h3>
          <div className="catalog-grid">
            {results.albums.map((album) => (
              <CatalogCard key={album.id} item={album} type="album" />
            ))}
          </div>
          {hasMore.albums && (
            <button className="glass-button" onClick={() => loadMore("albums")}>
              Show More
            </button>
          )}
        </>
      )}

      {/* KORISNICI I ARTISTI (OVO SE UVEK VIDI) */}
      <h3>Users</h3>
      <div className="users-grid">
        {results.standardUsers?.map((user) => (
          <UserCard key={user.id} user={user} />
        ))}
      </div>
      {/* ISPRAVKA: Prosleđujemo "standardUsers" umesto "users" */}
      {hasMore.standardUsers && (
        <button
          className="glass-button"
          onClick={() => loadMore("standardUsers")}
        >
          Show More
        </button>
      )}

      <h3>Artists</h3>
      <div className="users-grid">
        {results.artists?.map((artist) => (
          <UserCard key={artist.id} user={artist} />
        ))}
      </div>
      {/* ISPRAVKA: Dodato učitavanje za artiste */}
      {hasMore.artists && (
        <button className="glass-button" onClick={() => loadMore("artists")}>
          Show More
        </button>
      )}

      {/* AKO NIJE TAG PRETRAGA, PRIKAZUJEMO PLAYLISTE */}
      {!isTagSearch && (
        <>
          <h3>Playlists</h3>
          <div className="catalog-grid">
            {results.playlists.map((playlist) => (
              <CatalogCard key={playlist.id} item={playlist} type="playlist" />
            ))}
          </div>
          {hasMore.playlists && (
            <button
              className="glass-button"
              onClick={() => loadMore("playlists")}
            >
              Show More
            </button>
          )}
        </>
      )}
    </div>
  );
}
