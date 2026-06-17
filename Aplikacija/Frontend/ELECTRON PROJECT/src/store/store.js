import { create } from "zustand";
import audioService from "../services/audioService";

const useStore = create((set, get) => ({
  queue: [],
  currentSong: null,
  isPlaying: false,
  volume: 0.5,
  time: 0,
  duration: 0,
  currentIndex: -1,
  shuffledMode: false,

  //user
  user: null,
  accessToken: null,
  isAuthenticated: false,
  likedSongs: [], //uradi
  playlists: [], //uradi
  topSongs: [],
  topAlbum: null,
  
  //albums
  albums: [],
  setAlbums: (albums) => set({ albums }),
  currentAlbum: null,
  setCurrentAlbum: (album) =>
  set({
    currentAlbum: {
      ...album,
      songs: [...album.songs],
    },
    queue: [...album.songs],
  }),





  setUser: (user, accessToken) => set({ user: user, accessToken: accessToken, isAuthenticated: true }),
  
  logout: () => set({
  user: null,
  isAuthenticated: false,
  accessToken: null
}),
 

  setDuration: (duration) => set({ duration: duration }),

  changeVolume: (volume) => {
    audioService.setVolume(volume);
    set({ volume: volume });
  },

  setTime: (time) => {
    set({ time: time });
  },

  seek: (t) => {
  audioService.setTime(t);
},


  setAccessToken: (accessToken) => set({ accessToken: accessToken }),
  


  setQueue: (songs) => set({ queue: songs }),

  addSongs: (songs) =>
    set((state) => ({ 
      queue: [...state.queue, ...songs],
    })),

  setCurrentSong: (song, index) => {
    audioService.load(song);

    set({
      currentSong: song,
      currentIndex: index,
      isPlaying: true,
    });

    audioService.play();
  },

  playPreviousSong: () => {
    const { queue, currentIndex } = get();
    if (currentIndex <= 0) return;
    const prevIndex = currentIndex - 1;
    const prevSong = queue[prevIndex];
    audioService.load(prevSong);

    set({
      currentSong: prevSong,
      currentIndex: prevIndex,
      isPlaying: true,
    });

    audioService.play();
  },

  playNextSong: () => {
    const { queue, currentIndex } = get();
    if (currentIndex >= queue.length - 1) return;
    const nextIndex = currentIndex + 1;
    const nextSong = queue[nextIndex];
    audioService.load(nextSong);

    set({
      currentSong: nextSong,
      currentIndex: nextIndex,
      isPlaying: true,
    });

    audioService.play();
  },

  

  
  togglePlay: () => {
    const { isPlaying } = get();

    if (isPlaying) {
      audioService.pause();
    } else {
      audioService.play();
    }

    set({ isPlaying: !isPlaying });
  },


  setPlaybackRate: (rate) => {
    audioService.setPlaybackRate(rate);
  },

  deleteFromQueue: (id) =>
    set((state) => ({
      queue: state.queue.filter((s) => s.id !== id),
    })),
}));

export default useStore;