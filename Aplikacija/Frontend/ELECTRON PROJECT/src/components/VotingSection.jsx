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
    if (votedSongs[selectedSongId]) return;

    const confirmed = window.confirm("Are you sure you want to recommend this song?");
    if (!confirmed) return;

    try {
      const res = await insertSimilarSong(songId, selectedSongId);
      const responseData = await res.text();
      

      if (res.ok) {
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
        votedSongs={votedSongs} 
      />
    </div>
  );
}