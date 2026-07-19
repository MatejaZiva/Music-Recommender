import React, { useState } from "react";
import SongCard from "./reusable/SongCard"; // Proveri tačnu putanju!
import { voteForSimilarity } from "../api/recommendApi"; // Proveri tačnu putanju!

export default function SimilarSongsDisplay({ sourceSongId, similarSongs }) {
  const [votes, setVotes] = useState({});

  const handleVote = async (clickedSong) => {
    try {
      const voteType = true; 

      const res = await voteForSimilarity(sourceSongId, clickedSong.id, voteType);

      if (res.ok) {
        setVotes((prevVotes) => ({
          ...prevVotes,
          [clickedSong.id]: true, 
        }));
      } else {
        console.error("Greška pri glasanju, status:", res.status);
      }
    } catch (error) {
      console.error("Serverska greška pri glasanju:", error);
    }
  };

  if (!similarSongs || similarSongs.length === 0) return null;

  return (
    <div className="similar-songs-display" style={{ marginTop: "30px", padding: "20px" }}>
      <h2>Similar Songs</h2>
      
      <div className="songs-list">
        {similarSongs.map((song, index) => (
          <SongCard
            key={song.id}
            song={song}
            index={index}
            disableNav={true} 
            voteStatus={votes[song.id]} 
            onCardClick={() => handleVote(song)} 
          />
        ))}
      </div>
    </div>
  );
}