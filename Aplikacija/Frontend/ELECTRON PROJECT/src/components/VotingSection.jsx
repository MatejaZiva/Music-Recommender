import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SongSearchBar from "./SongSearchBar";
import SongSearchResults from "./SongSearchResults";
import { searchForSimilarSongs, insertSimilarSong } from "../api/recommendApi"; 

export default function VotingSection({ songId }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  // NOVO: Pamtimo id-jeve pesama za koje smo uspešno kliknuli "insert"
  const [votedSongs, setVotedSongs] = useState({});

  useEffect(() => {
    if (!searchQuery || searchQuery.length < 3) {
      setResults([]);
      return;
    }

    const fetchSongs = async () => {
      setLoading(true);
      try {
        const data = await searchForSimilarSongs(searchQuery);
        ("🎵 Backend response (Similar Search):", data);

        // Zaštita da 'results' uvek bude niz (rešava onaj .map problem od malopre)
        let items = [];
        if (Array.isArray(data)) {
          items = data;
        } else if (data && typeof data === 'object' && Array.isArray(data.songs)) {
          items = data.songs;
        }
        setResults(items); 
        
      } catch (error) {
        console.error("Greška pri pretrazi pesama", error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSongs();
  }, [searchQuery]);

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleVote = async (selectedSongId) => {
    // Ako smo vec glasali za nju i zelena je, ne radi nista
    if (votedSongs[selectedSongId]) return;

    const confirmed = window.confirm("Are you sure you want to recommend this song?");
    if (!confirmed) return;

    try {
      const res = await insertSimilarSong(songId, selectedSongId);
      const responseData = await res.text();
      
      ("🗳️ Backend response (Insert/Vote):", responseData, "Status:", res.status);

      if (res.ok) {
        // Umesto (ili uz) alert, FARBAMO PESMU U ZELENO:
        setVotedSongs(prev => ({
          ...prev,
          [selectedSongId]: true 
        }));
      } else {
        alert("Došlo je do greške na serveru.");
      }
    } catch (error) {
      console.error("Greška pri glasanju:", error);
      alert("Nije moguće povezati se sa serverom.");
    }
  };

  return (
    <div className="voting-section" style={{ padding: "20px" }}>
      <h2>Recommend a Similar Song</h2>
      
      <SongSearchBar onSearch={handleSearch} />

      <SongSearchResults 
        songs={results}
        loading={loading}
        searchQuery={searchQuery}
        onSongSelect={handleVote} 
        votedSongs={votedSongs} // PROSLEĐUJEMO ZELENE PESME
      />
    </div>
  );
}