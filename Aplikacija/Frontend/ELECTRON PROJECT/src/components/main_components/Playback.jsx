import useStore from "../../store/store";

export default function Playback() {
  const currentSong = useStore((s) => s.currentSong);
  const togglePlay = useStore((s) => s.togglePlay);
  const changeVolume = useStore((s) => s.changeVolume);
  const setTime = useStore((s) => s.setTime);
  const duration = useStore((s) => s.duration);
  const time = useStore((s) => s.time);
  const seek = useStore((s) => s.seek);
  const playPreviousSong = useStore((s) => s.playPreviousSong);
  const playNextSong = useStore((s) => s.playNextSong);
  const setPlaybackRate = useStore((s) => s.setPlaybackRate);
  const toggleShuffleMode = useStore((s) => s.toggleShuffleMode)
  const shuffledMode = useStore((s) => s.shuffledMode);



  return (
    <div className="playback-container">
      <button onClick={togglePlay}>Play/Pause</button>
      <button onClick={playPreviousSong}>{"<"}</button>
      <label className = "current-time">
        {Math.floor(time/60)}:
        {String(Math.floor(time%60)).padStart(2, "0")} / {  
         Math.floor(duration/60)}:
        {String(Math.floor(duration%60)).padStart(2, "0")}</label>
      <div className = "playback-slider">
        <input type="range"
         min="0"
         max="1" 
         step="0.0005" 
         id = "playback-slider"
         value = {duration > 0 ? time / duration : 0}
         onChange={(e) => {seek(duration * Number(e.target.value))}}
          />
      </div>

      <div className = "volume-slider">
        <input type="range"
         min="0"
         max="1" 
         step="0.01" 
         id = "volume-slider"
         onChange={(e) => changeVolume(Number(e.target.value))}
          />
      </div>
      <div className="speed-slider">
        <input
          type="range"
          min="0.5"
          max="2"
          step="0.1"
          defaultValue="1"
          onChange={(e) =>
            setPlaybackRate(Number(e.target.value))
          }
        />
      </div>
      <button onClick={toggleShuffleMode}  style={{
    color: shuffledMode
      ? "rgb(15,196,173)"
      : "white",
  }}>ShuffleMode</button>
      
      <button onClick={playNextSong}>{">"}</button> 

      <div>
        {currentSong?.name || "No song selected"}
      </div>

    </div>
  );
}