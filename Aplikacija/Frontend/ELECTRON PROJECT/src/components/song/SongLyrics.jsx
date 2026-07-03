import "../../styles/index.css";
import lyrics from "../../a_mockery/song/stat_lyrics1.lrc?raw";

//znaci cover, name pesme, album, artist
export default function SongLyrics( {lyrics} ) {
  return (
    <div className="lyrics-container">
        {lyrics?.split("\n").map((line, index) => (
            <p key={index}>{line}</p>
        ))}
    </div>
  );
}