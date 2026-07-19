import React from "react";
import SongCard from "./reusable/SongCard"; 

export default function SongSearchResults({ songs, loading, searchQuery, onSongSelect, votedSongs = {} }) {
  if (loading) return <div style={{ marginTop: "20px" }}>Searching songs...</div>;

  if (!loading && searchQuery.length >= 3 && songs.length === 0) {
    return (
      <div style={{ marginTop: "20px" }}>
        No songs found for "{searchQuery}".
      </div>
    );
  }

  if (songs.length === 0) return null;

  return (
    <div className="song-search-results" style={{ marginTop: "20px" }}>
      <h3>Results:</h3>
      
      <div className="songs-list">
        {Array.isArray(songs) && songs.map((song, i) => (
          <SongCard 
            key={song.id} 
            song={song} 
            index={i} 
            disableNav={true} 
            voteStatus={votedSongs[song.id]} 
            onCardClick={() => onSongSelect(song.id)} 
          />
        ))}
      </div>
    </div>
  );
}