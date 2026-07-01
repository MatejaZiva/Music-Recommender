import useStore from "../../store/store";
import {
  Play,
  Shuffle,
  Pause,
  SkipBack,
  SkipForward,
  Repeat,
  RepeatOff,
  Repeat1,
} from "lucide-react";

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
  const toggleShuffleMode = useStore((s) => s.toggleShuffleMode);

  const shuffledMode = useStore((s) => s.shuffledMode);
  const isPlaying = useStore((s) => s.isPlaying);
  //!DODAJ toggleRepeatMode

  return (
    <div className="playback-container">
      {/* TOP CONTROLS */}
      <div className="pb-controls">
        <button className="glass-button" onClick={playPreviousSong}>
          <SkipBack />
        </button>

        <button className="glass-button" onClick={togglePlay}>
          {isPlaying ? <Pause /> : <Play />}
        </button>

        <button className="glass-button" onClick={playNextSong}>
          <SkipForward />
        </button>

        <button
          className="glass-button"
          onClick={toggleShuffleMode}
          style={{ color: shuffledMode ? "rgb(15,196,173)" : "white" }}
        >
          <Shuffle />
        </button>
        <button
          className="glass-button"
          onClick={toggleShuffleMode}
          style={{ color: shuffledMode ? "rgb(15,196,173)" : "white" }}
        >
          <Repeat />
        </button>
      </div>

      {/* BOTTOM SECTION */}
      <div className="pb-bottom">
        <div className="pb-time">
          {Math.floor(time / 60)}:
          {String(Math.floor(time % 60)).padStart(2, "0")} /
          {Math.floor(duration / 60)}:
          {String(Math.floor(duration % 60)).padStart(2, "0")}
        </div>

        <input
          className="pb-seek"
          type="range"
          min="0"
          max="1"
          step="0.0005"
          value={duration > 0 ? time / duration : 0}
          onChange={(e) => seek(duration * Number(e.target.value))}
        />

        <input
          className="pb-volume"
          type="range"
          min="0"
          max="1"
          step="0.01"
          onChange={(e) => changeVolume(Number(e.target.value))}
        />

        <div className="pb-song">{currentSong?.name || "No song selected"}</div>
      </div>
    </div>
  );
}
