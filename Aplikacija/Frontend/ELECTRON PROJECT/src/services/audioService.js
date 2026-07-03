import useStore from "../store/store";
import * as Tone from "tone";

class AudioService {
  constructor() {
    this.audio = new Audio();
    this.audio.volume = 0.5;
    this.onEnded = null; // Store će ovde ubaciti funkciju za playNextSong

    this.audio.addEventListener("ended", () => {
      // Kada se pesma završi, odmah zovemo funkciju iz store-a bez čekanja importa
      if (this.onEnded) {
        this.onEnded();
      }
    });
    this.audio.addEventListener("error", () => {
      console.log("Audio error!");
      console.log(this.audio.error);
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
        // Dinamički import ovde je okej za setDuration, jer nije time-critical kao prelaz pesama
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
