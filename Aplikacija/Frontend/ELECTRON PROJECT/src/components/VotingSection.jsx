import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SongSearchBar from "./SongSearchBar";
import SongSearchResults from "./SongSearchResults";
import { 
  searchForSimilarSongs, 
  insertSimilarSong, 
  getSimilarSongsList, 
  voteForSimilarity 
} from "../api/recommendApi"; 

export default function VotingSection({ songId }) {
  const navigate = useNavigate();
  
  // State za postojecu listu sličnih pesama
  const [similarSongs, setSimilarSongs] = useState([]);
  const [loadingSimilar, setLoadingSimilar] = useState(true);

  // State za pretragu
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);

  // 1. Dohvatanje inicijalne liste sličnih pesama (GET /similar/:songId)
  const fetchSimilarSongs = async () => {
    setLoadingSimilar(true);
    try {
      const data = await getSimilarSongsList(songId);
      // U zavisnosti kako tačno vraća tvoj kolega (da li je cist niz ili objekat)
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


  // 2. Logika za pretragu novih pesama za insert (GET /similar/search)
  useEffect(() => {
    if (!searchQuery || searchQuery.length < 3) {
      setResults([]);
      return;
    }

    const fetchSongs = async () => {
      setLoadingSearch(true);
      try {
        const data = await searchForSimilarSongs(searchQuery);
        let items = Array.isArray(data) ? data : (data?.songs || []);
        setResults(items); 
      } catch (error) {
        console.error("Greška pri pretrazi pesama", error);
        setResults([]);
      } finally {
        setLoadingSearch(false);
      }
    };

    // Dodat timeout da ne gadjamo bazu na svaki otkucan slovo (Debouncing)
    const delayDebounce = setTimeout(() => {
      fetchSongs();
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  // 3. Insertovanje iz search-a (POST /similar/:sourceSongId/insert/:recommendSongId)
  const handleInsert = async (selectedSongId) => {
    try {
      const res = await insertSimilarSong(songId, selectedSongId);
      // res.likeInserted nam vraća true (lajkovao) ili false (neutralno)

      // Ažuriramo listu search rezultata lokalno za brzi UI odziv
      setResults(prevResults => prevResults.map(song => {
        if (song.id === selectedSongId || song.songId === selectedSongId) {
          return { ...song, liked: res.likeInserted, disliked: false };
        }
        return song;
      }));

      // Obavezno osvežavamo listu sličnih pesama dole da bi se nova pesma pojavila
      fetchSimilarSongs(); 
    } catch (error) {
      console.error("Greška pri insertovanju:", error);
      alert("Došlo je do greške na serveru.");
    }
  };

  // 4. Glasanje na već postojećoj listi sličnih pesama (PUT /similar/../vote/..)
  const handleVote = async (recommendSongId, voteType) => {
    try {
      const res = await voteForSimilarity(songId, recommendSongId, voteType);
      // res nam vraća { like: bool, dislike: bool }

      // Odmah ažuriramo listu kako bi se brojači i boje dugmića promenili bez čekanja servera
      fetchSimilarSongs(); 
    } catch (error) {
      console.error("Greška pri glasanju:", error);
      alert("Došlo je do greške pri glasanju.");
    }
  };

  return (
    <div className="voting-section" style={{ padding: "20px" }}>
      
      {/* --- DEO 1: Lista već preporučenih sličnih pesama --- */}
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
                
                {/* Dugme za Like */}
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
                
                {/* Dugme za Dislike */}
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
              </div>
            ))
          ) : (
            <p>Nema sličnih pesama. Pretraži ispod i dodaj prvu!</p>
          )}
        </div>
      )}

      {/* --- DEO 2: Pretraga i dodavanje novih --- */}
      <h2>Pretraži i dodaj sličnu pesmu</h2>
      <SongSearchBar onSearch={handleSearch} />

      {/* Prosleđujemo handleInsert za onClick funkciju na kartici iz search-a */}
      <SongSearchResults 
        songs={results}
        loading={loadingSearch}
        searchQuery={searchQuery}
        onSongSelect={handleInsert} 
      />
    </div>
  );
}