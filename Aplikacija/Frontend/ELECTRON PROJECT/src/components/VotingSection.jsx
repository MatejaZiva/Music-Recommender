import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SongSearchBar from "./SongSearchBar";
import SongSearchResults from "./SongSearchResults";
import { 
  searchForSimilarSongs, 
  insertSimilarSong, 
  getSimilarSongsList, 
  voteForSimilarity,
  loadMoreSimilarSongs
} from "../api/recommendApi"; 
import useStore from "../store/store";
import { ArrowBigUp, ArrowBigDown } from "lucide-react";
import useMessageStore from "../store/messageStore";


export default function VotingSection({ songId }) {
  const navigate = useNavigate();
  
  // State za postojecu listu sličnih pesama
  const [similarSongs, setSimilarSongs] = useState([]);
  const [loadingSimilar, setLoadingSimilar] = useState(true);
  const showMessage = useMessageStore((s) => s.showMessage);
  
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
        
        // ---> NOVO: Izbacujemo pesmu na kojoj se trenutno nalazimo <---
        items = items.filter((item) => String(item.id || item.songId) !== String(songId));
        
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
    
    if (!prevId || lastItem?.nameRank === undefined || lastItem?.popularity === undefined) {
      console.warn("Nedostaju parametri za paginaciju (nameRank, popularity ili id)", lastItem);
      return;
    }

    try {
      const newItemsData = await loadMoreSimilarSongs(
        searchQuery, 
        lastItem.nameRank, 
        lastItem.popularity, 
        prevId
      );
      
      let newItems = Array.isArray(newItemsData) ? newItemsData : (newItemsData?.songs || []);

      // ---> NOVO: Izbacujemo trenutnu pesmu i kod paginacije <---
      newItems = newItems.filter((item) => String(item.id || item.songId) !== String(songId));

      if (newItems.length === 0 || newItems.length < LOAD_LIMIT) {
        setHasMoreSearch(false);
      }

      setResults((prev) => {
        const merged = [...prev, ...newItems];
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
      showMessage("Došlo je do greške na serveru.", "error");
    }
  };

  // 5. Glasanje na postojećoj listi
  const handleVote = async (recommendSongId, voteType) => {
    try {
      await voteForSimilarity(songId, recommendSongId, voteType);
      fetchSimilarSongs(); 
    } catch (error) {
      console.error("Greška pri glasanju:", error);
      showMessage("Došlo je do greške pri glasanju.", "error");
    }
  };

  return (
    <div className="voting-section" style={{ padding: "20px", color: "#fff" }}>
      
      {/* DEO 1: Postojeće slične pesme */}
      <h2 style={{ marginBottom: "20px" }}>Slične pesme</h2>
      {loadingSimilar ? (
        <p style={{ color: "#aaa" }}>Učitavanje sličnih pesama...</p>
      ) : (
        <div className="similar-songs-list" style={{ marginBottom: "40px" }}>
          {similarSongs.length > 0 ? (
            similarSongs.map((song) => {
              const isLiked = song.vote === "like";
              const isDisliked = song.vote === "dislike";

              return (
                <div 
                  key={song.songId || song.id} 
                  style={{ 
                    display: "flex", 
                    gap: "16px", 
                    alignItems: "center", 
                    padding: "12px 16px",
                    marginBottom: "10px", 
                    background: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    borderRadius: "12px",
                    transition: "background 0.2s ease"
                  }}
                >
                  {/* Naziv pesme */}
                  <span style={{ fontWeight: "600", flex: 1, fontSize: "16px" }}>
                    {song.songName || song.name}
                  </span>

                  {/* Brojač glasova (zeleni i crveni) */}
                  <div style={{ display: "flex", gap: "12px", alignItems: "center", marginRight: "8px" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "4px", color: "#4ade80", fontWeight: "600" }}>
                      <ArrowBigUp size={22} fill="#4ade80" /> 
                      {song.likes || 0}
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: "4px", color: "#f87171", fontWeight: "600" }}>
                      <ArrowBigDown size={22} fill="#f87171" /> 
                      {song.dislikes || 0}
                    </span>
                  </div>
                
                  {/* Akcione tipke */}
                  {user?.typeOfUser === "standard" && (
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button 
                        className={`glass-button ${isLiked ? "voted-like" : ""}`}
                        onClick={() => handleVote(song.songId || song.id, "like")}
                      >
                        Like
                      </button>
                      
                      <button 
                        className={`glass-button ${isDisliked ? "voted-dislike" : ""}`}
                        onClick={() => handleVote(song.songId || song.id, "dislike")}
                      >
                        Dislike
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <p style={{ color: "#aaa" }}>Nema sličnih pesama. Pretraži ispod i dodaj prvu!</p>
          )}
        </div>
      )}

      {/* DEO 2: Pretraga */}
      {user?.typeOfUser === "standard" && (
        <>
          <h2 style={{ marginBottom: "15px" }}>Pretraži i dodaj sličnu pesmu</h2>
          <SongSearchBar onSearch={handleSearch} />
          <SongSearchResults 
            songs={results}
            loading={loadingSearch}
            searchQuery={searchQuery}
            onSongSelect={handleInsert} 
          />

          {hasMoreSearch && !loadingSearch && (
            <div style={{ marginTop: "20px", display: "flex", justifyCenter: "center" }}>
              <button 
                className="glass-button" 
                onClick={handleLoadMore}
                style={{ width: "100%", textAlign: "center" }}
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