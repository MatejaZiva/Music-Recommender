import useStore from "../store/store";
import * as Tone from "tone";

class AudioService {
  constructor() {
    this.audio = new Audio();
    this.audio.volume = 0.5;
    this.onEnded = null; 

    this.audio.addEventListener("ended", () => {
      if (this.onEnded) {
        this.onEnded();
      }
    });
    this.audio.addEventListener("error", () => {
    });
    this.onExpiredUrl = null;

this.audio.addEventListener("error", async () => {
  if (this.onExpiredUrl) {
    await this.onExpiredUrl();
  }
});
  }

  async load(song) {
    if (!song?.url) return;

    this.audio.src = song.url;
    await this.audio.load();

    return new Promise((resolve) => {
      this.audio.onloadedmetadata = () => {
        import("../store/store").then(({ default: useStore }) => {
          useStore.getState().setDuration(this.audio.duration);
        });
        resolve();
      };
    });
  }

  play() {
    return this.audio.play();
  }

  pause() {
    this.audio.pause();
  }

  toggle() {
    if (this.audio.paused) {
      this.play();
    } else {
      this.pause();
    }
  }

  setVolume(v) {
    this.audio.volume = v;
  }

  setPlaybackRate(rate) {
    this.audio.playbackRate = rate;
  }

  setTime(t) {
    this.audio.currentTime = t;
  }

  getCurrentTime() {
    return this.audio.currentTime;
  }

  getDuration() {
    return this.audio.duration || 0;
  }

  getIsPlaying() {
    return !this.audio.paused;
  }

  startTimeSync(callback) {
    const update = () => {
      callback(this.audio.currentTime);
      requestAnimationFrame(update);
    };
    update();
  }

  next() {}
  prev() {}
}

export default new AudioService();
