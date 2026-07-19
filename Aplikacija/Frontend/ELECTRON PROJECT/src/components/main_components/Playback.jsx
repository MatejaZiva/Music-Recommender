import useStore from "../../store/store";
import * as Slider from "@radix-ui/react-slider";
import {
  Play,
  Shuffle,
  Pause,
  SkipBack,
  SkipForward,
  Repeat,
  Repeat1,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

export default function Playback() {
  const { t } = useTranslation();
  const currentSong = useStore((s) => s.currentSong);
  const togglePlay = useStore((s) => s.togglePlay);
  const changeVolume = useStore((s) => s.changeVolume);
  const volume = useStore((s) => s.volume);
  const seek = useStore((s) => s.seek);
  const duration = useStore((s) => s.duration);
  const time = useStore((s) => s.time);
  const playPreviousSong = useStore((s) => s.playPreviousSong);
  const playNextSong = useStore((s) => s.playNextSong);

  const shuffleEnabled = useStore((s) => s.shuffle);
  const setShuffle = useStore((s) => s.setShuffle);

  const loopMode = useStore((s) => s.loopMode);
  const toggleLoop = useStore((s) => s.toggleLoop);

  const isPlaying = useStore((s) => s.isPlaying);
  const swatches = useStore((s) => s.swatches);
  const navigate = useNavigate();

  const dynamicStyle = {
    background: `linear-gradient(to right, ${swatches?.vibrant1 || "#ffffff"}, ${swatches?.vibrant2 || "#000000"})`,
    position: "absolute",
    height: "100%",
    borderRadius: "999px",
  };

  const songDisplay = currentSong?.ownerName
    ? `${currentSong.ownerName} - ${currentSong.name} *** `
    : "";

  return (
    <div className="playback-container">
      <style>
        {`
          .pb-top-row {
            display: grid;
            grid-template-columns: 1fr auto 1fr;
            align-items: center;
            width: 100%;
            margin-bottom: 10px;
          }
          .pb-controls-wrapper {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 10px;
          }
          .winamp-screen {
            justify-self: end;
            width: 200px;
            overflow: hidden;
            cursor: pointer;
          }
          .marquee-text {
            display: inline-block;
            white-space: nowrap;
            padding-left: 100%;
            animation: marquee 8s linear infinite;
          }
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-100%); }
          }
        `}
      </style>

      <div className="pb-top-row">
        <div></div>

        <div className="pb-controls-wrapper">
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
            onClick={setShuffle}
            style={{ color: shuffleEnabled ? "#4ade80" : "inherit" }}
          >
            <Shuffle />
          </button>

          <button
            className="glass-button"
            onClick={toggleLoop}
            style={{ color: loopMode !== "off" ? "#4ade80" : "inherit" }}
          >
            {loopMode === "one" ? <Repeat1 /> : <Repeat />}
          </button>
        </div>

        <div
          className="winamp-screen"
          onClick={() => navigate(`song/${currentSong?.id}`)}
        >
          <div
            className="marquee-text blue-text-glow"
            style={{ fontFamily: "sixteen-segment", fontSize: "16px" }}
          >
            {songDisplay}
          </div>
        </div>
      </div>

      <div className="pb-bottom" style={{ display: "flex", alignItems: "center" }}>
        <div className="pb-time">
          {Math.floor(time / 60)}:{String(Math.floor(time % 60)).padStart(2, "0")} /{" "}
          {Math.floor(duration / 60)}:{String(Math.floor(duration % 60)).padStart(2, "0")}
        </div>

        <div className="pb-seek" style={{ flex: 1, padding: "0 10px" }}>
          <Slider.Root
            className="SliderRoot"
            value={[time || 0]}
            max={duration > 0 ? duration : 1}
            step={0.1}
            onValueChange={(val) => seek(val[0])}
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

        <div className="pb-volume" style={{ width: 100 }}>
          <Slider.Root
            className="SliderRoot"
            value={[volume !== undefined ? volume : 1]}
            max={1}
            step={0.01}
            onValueChange={(val) => changeVolume(val[0])}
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
      </div>
    </div>
  );
}