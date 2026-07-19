import { useSearchParams } from "react-router-dom";
import "../styles/index.css";
import { useEffect, useState } from "react";
import { apiFetch } from "../api/apiClient";
import { useNavigate } from "react-router-dom";
import SongCard from "./reusable/SongCard";
import CatalogCard from "./reusable/CatalogCard";
import UserCard from "./reusable/UserCard";
import { useTranslation } from "react-i18next";

export default function SearchResults({ query, section }) {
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
  
  const {t} = useTranslation();
  const [hasMore, setHasMore] = useState({
    songs: true,
    albums: true,
    standardUsers: true,
    artists: true,
    playlists: true,
  });

  const navigate = useNavigate();
  const LOAD_LIMIT = 2; 

  const isTagSearch = query ? query.includes("#") : false;

  const loadMore = async (type) => {
    const list = results[type];

    if (!list.length || !hasMore[type]) return;

    const lastItem = list[list.length - 1];
    if (!lastItem?.id || !lastItem?.name) return;

    const url = `https://groove-wired-ensnare.ngrok-free.dev/search/more/${type}/${lastItem.nameRank}/${encodeURIComponent(
      lastItem.popularity,
    )}/${lastItem.id}?name=${encodeURIComponent(query)}`;


    const res = await apiFetch(url);
    const text = await res.text();

    let data = null;
    try {
      data = JSON.parse(text);
    } catch (e) {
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
    if (flags.lengthLong) return t("Query is too long");
    if (flags.invalidCharacters) return t("Query contains invalid characters");
    return t("Unknown search error");
  };

  useEffect(() => {
    if (!query || query.length < 3) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        let fetchUrl = `https://groove-wired-ensnare.ngrok-free.dev/search/global?name=${encodeURIComponent(query)}`;

        if (isTagSearch) {
          fetchUrl = `https://groove-wired-ensnare.ngrok-free.dev/search/tag?searchTag=${encodeURIComponent(query)}`;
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
      <h2>{t("Search Results for:")} {query}</h2>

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
              {t("Show more")}
            </button>
          )}

          <h3>{t("Albums")}</h3>
          <div className="catalog-grid">
            {results.albums.map((album) => (
              <CatalogCard key={album.id} item={album} type="album" />
            ))}
          </div>
          {hasMore.albums && (
            <button className="glass-button" onClick={() => loadMore("albums")}>
              {t("Show More")}
            </button>
          )}
        </>
      )}

      <h3>{t("Users")}</h3>
      <div className="users-grid">
        {results.standardUsers?.map((user) => (
          <UserCard key={user.id} user={user} />
        ))}
      </div>
      {hasMore.standardUsers && (
        <button
          className="glass-button"
          onClick={() => loadMore("standardUsers")}
        >
          {t("Show More")}
        </button>
      )}

      <h3>{t("Artists")}</h3>
      <div className="users-grid">
        {results.artists?.map((artist) => (
          <UserCard key={artist.id} user={artist} />
        ))}
      </div>
      {hasMore.artists && (
        <button className="glass-button" onClick={() => loadMore("artists")}>
          {t("Show More")}
        </button>
      )}

      {!isTagSearch && (
        <>
          <h3>{t("Playlists")}</h3>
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
              {t("Show More")}
            </button>
          )}
        </>
      )}
    </div>
  );
}
