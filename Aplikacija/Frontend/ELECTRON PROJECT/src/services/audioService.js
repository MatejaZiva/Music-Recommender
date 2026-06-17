import useStore from "../store/store";
import * as Tone from "tone";

class AudioService {
  constructor() {
    // AUDIO ENGINE
    this.player = new Tone.Player();

    this.pitchShift = new Tone.PitchShift(-2);

    this.reverb = new Tone.Reverb({
      decay: 15,
      wet: 0.65,
    });

    // CHAIN: Player -> Pitch -> Reverb -> Output
    this.player.chain(this.pitchShift, this.reverb);
    this.reverb.toDestination();

    // default slowed + vibe
    this.player.playbackRate = 0.85;

    // state
    this.current = null;
    this.isReady = false;

    // events
    this.player.onstop = () => {
      useStore.getState().playNextSong();
    };

    // time sync
    this.startTimeSync();
  }

  async load(song) {
    if (!song?.url) return;

    this.current = song;

    await Tone.start();
    await this.player.load(song.url);

    this.isReady = true; // ✅ DODAJ

    useStore.getState().setDuration(this.player.buffer.duration);
  }

  play() {
    if (!this.isReady || !this.player.buffer) return;

  this.player.start(undefined, this.getCurrentTime());
  }

  pause() {
    this.player.stop();
  }

  toggle() {
    if (this.player.state === "started") {
      this.pause();
    } else {
      this.play();
    }
  }

  setVolume(v) {
    this.player.volume.value = Tone.gainToDb(v);
  }

  setPlaybackRate(rate) {
    this.player.playbackRate = rate;
  }

  setTime(t) {
    // smooth seek
    this.player.start(undefined, t);
  }

  getCurrentTime() {
    if (this.player.state !== "started") return 0;
    return this.player.toSeconds(this.player.progress);
  }

  getDuration() {
    return this.player.buffer?.duration || 0;
  }

  startTimeSync() {
    const loop = () => {
      if (this.player.state === "started") {
        useStore
          .getState()
          .setTime(this.player.toSeconds(this.player.progress));
      }

      requestAnimationFrame(loop);
    };

    loop();
  }

  next() {}
  prev() {}
}

export default new AudioService();