import { useState } from "react";
import "../../styles/index.css";

export default function SongLyrics({ lyrics }) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!lyrics || lyrics.trim() === "") {
    return (
      <div className="lyrics-container">
        <p>No lyrics available for this song.</p>
      </div>
    );
  }

  const lines = lyrics.split("\n");
  const needsToggle = lines.length > 5;

  return (
    <div className="lyrics-container">
      <div className={`lyrics-content ${!isExpanded && needsToggle ? "collapsed" : ""}`}>
        {lines.map((line, index) => (
          <p key={index}>{line || "\u00A0"}</p>
        ))}
      </div>

      {needsToggle && (
        <button 
          className="glass-button" 
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? "Show Less" : "Show Complete Lyrics"}
        </button>
      )}
    </div>
  );
}