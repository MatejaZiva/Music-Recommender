import React, { useState } from "react";
import SongCard from "./reusable/SongCard"; // Proveri tačnu putanju!
import { voteForSimilarity } from "../api/recommendApi"; // Proveri tačnu putanju!

export default function SimilarSongsDisplay({ sourceSongId, similarSongs }) {
  // Stanje koje čuva glasove: { "id_pesme": true }
  const [votes, setVotes] = useState({});

  const handleVote = async (clickedSong) => {
    try {
      // Pošto je backend rekao da svaki voteType bude true (za like)
      const voteType = true; 

      // Šaljemo API zahtev: (Trenutna pesma, Pesma iz liste, Glas)
      const res = await voteForSimilarity(sourceSongId, clickedSong.id, voteType);

      if (res.ok) {
        // Ako je uspešno, beležimo 'true' u stanje za tu pesmu
        // Zbog ovoga će se tvoj SongCard automatski obojiti u zeleno!
        setVotes((prevVotes) => ({
          ...prevVotes,
          [clickedSong.id]: true, 
        }));
        (`Uspešno glasano za pesmu: ${clickedSong.name}`);
      } else {
        console.error("Greška pri glasanju, status:", res.status);
      }
    } catch (error) {
      console.error("Serverska greška pri glasanju:", error);
    }
  };

  // Ako nema pesama, ne prikazujemo ništa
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
            // 1. GASIMO NAVIGACIJU:
            disableNav={true} 
            // 2. PROSLEĐUJEMO ZELENU ILI CRVENU BOJU OKVIRA (iz state-a):
            voteStatus={votes[song.id]} 
            // 3. OKIDAMO GLASANJE NA KLIK:
            onCardClick={() => handleVote(song)} 
          />
        ))}
      </div>
    </div>
  );
}