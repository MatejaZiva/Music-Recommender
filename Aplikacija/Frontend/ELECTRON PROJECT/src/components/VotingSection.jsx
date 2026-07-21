import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SongSearchBar from "./SongSearchBar";
import SongSearchResults from "./SongSearchResults";
import { 
  searchForSimilarSongs, 
  insertSimilarSong, 
  getSimilarSongsList, 
  voteForSimilarity,
  loadMoreSimilarSongs // IMPORT ZA LOAD MORE
} from "../api/recommendApi"; 
import useStore from "../store/store";

export default function VotingSection({ songId }) {
  const navigate = useNavigate();
  
  // State za postojecu listu sličnih pesama
  const [similarSongs, setSimilarSongs] = useState([]);
  const [loadingSimilar, setLoadingSimilar] = useState(true);

  // State za pretragu
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const user = useStore((s) => s.user);

  
  // Paginacija state
  const [hasMoreSearch, setHasMoreSearch] = useState(false);
  const LOAD_LIMIT = 10; 

  // 1. Dohvatanje inicijalne liste sličnih pesama
  const fetchSimilarSongs = async () => {
    setLoadingSimilar(true);
    try {
      const data = await getSimilarSongsList(songId);
      let items = Array.isArray(data) ? data : (data?.songs || []);
      setSimilarSongs(items);
    } catch (error) {
      console.error("Greška pri dohvatanju sličnih pesama", error);
    } finally {
      setLoadingSimilar(false);
    }
  };

  useEffect(() => {
    if (songId) fetchSimilarSongs();
  }, [songId]);


  // 2. Pretraga pesama za dodavanje
  useEffect(() => {
    if (!searchQuery || searchQuery.length < 3) {
      setResults([]);
      setHasMoreSearch(false);
      return;
    }

    const fetchSongs = async () => {
      setLoadingSearch(true);
      try {
        const data = await searchForSimilarSongs(searchQuery);
        let items = Array.isArray(data) ? data : (data?.songs || []);
        
        setResults(items); 
        setHasMoreSearch(items.length >= LOAD_LIMIT);
      } catch (error) {
        console.error("Greška pri pretrazi pesama", error);
        setResults([]);
        setHasMoreSearch(false);
      } finally {
        setLoadingSearch(false);
      }
    };

    const delayDebounce = setTimeout(() => {
      fetchSongs();
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  // 3. Učitavanje više rezultata iz pretrage (Show More)
  const handleLoadMore = async () => {
    if (!results.length || !hasMoreSearch) return;

    const lastItem = results[results.length - 1];
    const prevId = lastItem?.id || lastItem?.songId; 
    
    // Proveravamo da li imamo sve potrebne podatke iz prethodnog itema
    if (!prevId || lastItem?.nameRank === undefined || lastItem?.popularity === undefined) {
        console.warn("Nedostaju parametri za paginaciju (nameRank, popularity ili id)", lastItem);
        return;
    }

    try {
      // Šaljemo tačno parametre koje backend očekuje
      const newItemsData = await loadMoreSimilarSongs(
          searchQuery, 
          lastItem.nameRank, 
          lastItem.popularity, 
          prevId
      );
      
      const newItems = Array.isArray(newItemsData) ? newItemsData : (newItemsData?.songs || []);

      if (newItems.length === 0) {
        setHasMoreSearch(false);
        return;
      }

      if (newItems.length < LOAD_LIMIT) {
        setHasMoreSearch(false);
      }

      setResults((prev) => {
        const merged = [...prev, ...newItems];
        
        // Otklanjamo duplikate po ID-ju
        const unique = Array.from(
          new Map(merged.map((item) => [item.id || item.songId, item])).values()
        );
        return unique;
      });
    } catch (error) {
      console.error("Greška pri učitavanju više pesama:", error);
    }
  };

  // 4. Insertovanje iz search-a
  const handleInsert = async (selectedSongId) => {
    try {
      const res = await insertSimilarSong(songId, selectedSongId);

      setResults(prevResults => prevResults.map(song => {
        if (song.id === selectedSongId || song.songId === selectedSongId) {
          return { ...song, liked: res.likeInserted, disliked: false };
        }
        return song;
      }));

      fetchSimilarSongs(); 
    } catch (error) {
      console.error("Greška pri insertovanju:", error);
      alert("Došlo je do greške na serveru.");
    }
  };

  // 5. Glasanje na postojećoj listi
  const handleVote = async (recommendSongId, voteType) => {
    try {
      await voteForSimilarity(songId, recommendSongId, voteType);
      fetchSimilarSongs(); 
    } catch (error) {
      console.error("Greška pri glasanju:", error);
      alert("Došlo je do greške pri glasanju.");
    }
  };

  return (
    <div className="voting-section" style={{ padding: "20px" }}>
      
      {/* DEO 1: Postojeće slične pesme */}
      <h2>Slične pesme</h2>
      {loadingSimilar ? (
        <p>Učitavanje sličnih pesama...</p>
      ) : (
        <div className="similar-songs-list" style={{ marginBottom: "40px" }}>
          {similarSongs.length > 0 ? (
            similarSongs.map((song) => (
              <div key={song.songId || song.id} style={{ 
                display: "flex", gap: "15px", alignItems: "center", marginBottom: "10px", 
                borderBottom: "1px solid #ccc", paddingBottom: "10px" 
              }}>
                <span style={{ fontWeight: "bold", width: "200px" }}>
                  {song.songName || song.name}
                </span>
                <span>👍 {song.likes || 0}</span>
                <span>👎 {song.dislikes || 0}</span>
                
                    {user?.typeOfUser === "standard" && (
        <>
                <button 
                  style={{ 
                    backgroundColor: song.vote === "like" ? "green" : "transparent",
                    color: song.vote === "like" ? "white" : "inherit",
                    cursor: "pointer"
                  }}
                  onClick={() => handleVote(song.songId || song.id, "like")}
                >
                  Like
                </button>
                
                <button 
                  style={{ 
                    backgroundColor: song.vote === "dislike" ? "red" : "transparent",
                    color: song.vote === "dislike" ? "white" : "inherit",
                    cursor: "pointer"
                  }}
                  onClick={() => handleVote(song.songId || song.id, "dislike")}
                >
                  Dislike
                </button>
                  </>)}
              </div>
            ))
          ) : (
            <p>Nema sličnih pesama. Pretraži ispod i dodaj prvu!</p>
          )}
        </div>
      )}

      
     {user?.typeOfUser === "standard" && (
        <>
      <h2>Pretraži i dodaj sličnu pesmu</h2>
      <SongSearchBar onSearch={handleSearch} />
          <SongSearchResults 
            songs={results}
            loading={loadingSearch}
            searchQuery={searchQuery}
            onSongSelect={handleInsert} 
          />

          {hasMoreSearch && !loadingSearch && (
            <div style={{ marginTop: "15px" }}>
              <button 
                className="glass-button" 
                onClick={handleLoadMore}
              >
                Prikaži više
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}