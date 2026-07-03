import useStore from "../../store/store";
import * as Slider from "@radix-ui/react-slider";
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
  const volume = useStore((s) => s.volume); // Dodato da bi slider imao kontrolisan value
  const setTime = useStore((s) => s.setTime);
  const duration = useStore((s) => s.duration);
  const time = useStore((s) => s.time);
  const seek = useStore((s) => s.seek);
  const playPreviousSong = useStore((s) => s.playPreviousSong);
  const playNextSong = useStore((s) => s.playNextSong);
  const setPlaybackRate = useStore((s) => s.setPlaybackRate);
  const shuffleEnabled = useStore((s) => s.shuffle);
  const setShuffle = useStore((s) => s.setShuffle);
  const isPlaying = useStore((s) => s.isPlaying);
  const swatches = useStore((s) => s.swatches);
  const triggerFlash = (e) => {
    const el = e.currentTarget;
    el.classList.remove("flash-glow"); // reset ako se spamuje
    void el.offsetWidth; // FORCE reflow (trik da restartuje animaciju)
    el.classList.add("flash-glow");
  };
  const dynamicStyle = {
    background: `linear-gradient(to right, ${swatches?.Muted || swatches?.DarkVibrant || swatches?.Muted || swatches?.LightMuted || "#ffffff"}, ${swatches?.DarkVibrant || swatches?.LightVibrant || swatches?.Muted || swatches?.LightMuted || "#000000"})`,
    position:
      "absolute" /* OVO JE FALILO - Ključno za prikaz popunjenog dela */,
    height: "100%",
    borderRadius: "999px",
  };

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

        <button className="glass-button" onClick={setShuffle}>
          <Shuffle />
        </button>
        <button className="glass-button" onClick={setShuffle}>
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

        {/* SEEK SLIDER */}
        <div className="pb-seek" style={{ flex: 1, padding: "0 10px" }}>
          <Slider.Root
            className="SliderRoot"
            value={[time || 0]}
            max={duration > 0 ? duration : 1}
            step={0.1}
            onValueChange={(val) => seek(val[0])} // Radix trik: val[0]
          >
            <Slider.Track className="SliderTrack">
              <Slider.Range
                className={!swatches ? "SliderRange" : undefined}
                style={swatches ? dynamicStyle : undefined}
              />
            </Slider.Track>
            <Slider.Thumb className="SliderThumb" />
          </Slider.Root>
        </div>

        {/* VOLUME SLIDER */}
        <div className="pb-volume" style={{ width: 100 }}>
          <Slider.Root
            className="SliderRoot"
            value={[volume !== undefined ? volume : 1]} // Podrazumevano na 1 (100%) ako volume nije u store-u
            max={1}
            step={0.01}
            onValueChange={(val) => changeVolume(val[0])} // Radix trik: val[0]
          >
            <Slider.Track className="SliderTrack">
              <Slider.Range
                className={!swatches ? "SliderRange" : undefined}
                style={swatches ? dynamicStyle : undefined}
              />
            </Slider.Track>
            <Slider.Thumb className="SliderThumb" />
          </Slider.Root>
        </div>

        <div className="pb-song">{currentSong?.name || "No song selected"}</div>
      </div>
    </div>
  );
}
