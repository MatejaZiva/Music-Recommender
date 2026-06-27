import { create } from "zustand";
import audioService from "../services/audioService";
import { apiFetch } from "../api/apiClient";
import { logoutUser } from "../api/logout";
import { shuffle } from "../utils/shuffleAlgo";

const loadSongWithUrl = async (song) => {
  const res = await apiFetch(
    `https://192.168.1.30:3000/song/temp/${song.id}`
  );

  if (!res.ok) throw new Error("No permission");

  const data = await res.json();

  const audioUrl =
    `https://192.168.1.30:3000/song/play?songId=${data.songId}&expDate=${data.expDate}&signature=${data.signature}`;

  await audioService.load({
    ...song,
    url: audioUrl,
  });

  return audioUrl;
};

const useStore = create((set, get) => ({
  queue: [],
  originalQueue: [],
  currentSong: null,
  isPlaying: false,
  volume: 0.5,
  time: 0,
  duration: 0,
  currentIndex: -1,
  shuffledMode: false,
  timeSyncStarted: false,

  //route
  currentRoute: null,
  setCurrentRoute: (route) => set({ currentRoute: route }),
  previousRoute: null,
  setPreviousRooute: (route) => set({ previousRoute: route}),
  //friends
  friends: [],
  friendRequests: [],
  sentRequests: [],
  lastSeenFriendRequestCount: 0,
  setFriends: (friends) => set({friends}),
  setFriendRequests: (friendRequests) => set({friendRequests: friendRequests}),
  setSentRequests: (sentRequests) => set({sentRequests: sentRequests}),
setLastSeenFriendRequestCount: (c) =>
  set({ lastSeenFriendRequestCount: c }),

removeFriendRequest: (id) =>
  set((state) => ({
    friendRequests: state.friendRequests.filter(r => r.id !== id),
  })),
  
  //user
  user: null,
  typeOfUser: null,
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
    originalQueue: [...album.songs],
  }),

  


  playSong: async (song, index) => {
  try {
    await loadSongWithUrl(song);

    audioService.play();
    if (!get().timeSyncStarted) {
  audioService.startTimeSync((t) => {
    set({ time: t });
  });

  set({ timeSyncStarted: true });
}

    // update state
    set({
      currentSong: song,
      currentIndex: index,
      isPlaying: true,
    });

  } catch (err) {
    console.error("playSong failed:", err);
  }
},




  setUser: (user, accessToken) => set({ user: user, accessToken: accessToken, isAuthenticated: true}),
  
  logout: async () => {
  console.log("LOGOUT CALLED");
  try {
    // 1. backend logout (brisanje refresh cookie-a)
    await logoutUser();

    // 2. stop audio
    audioService.pause();

    // 3. reset player state
    set({
      user: null,
      isAuthenticated: false,
      accessToken: null,
      timeSyncStarted: false,
      queue: [],
      currentSong: null,
      currentIndex: -1,
      isPlaying: false,
      time: 0,
      duration: 0,
    });

  } catch (err) {
    console.error("Logout failed:", err);
  }
},
 

  setDuration: (duration) => set({ duration: duration }),

  changeVolume: (volume) => {
    audioService.setVolume(volume);
    set({ volume: volume });
  },

  setTime: (time) => set({ time }),

seek: (t) => {
  audioService.setTime(t);
  set({time: t});
},


  setAccessToken: (accessToken) => set({ accessToken: accessToken }),
  


  setQueue: (songs) => set({ queue: songs }),

  addToQueue: (song) => set((state) => ({
    queue: [...state.queue, song],
    originalQueue: [...state.originalQueue, song]
  })),

  addSongs: (songs) =>
    set((state) => ({ 
      queue: [...state.queue, ...songs],
      originalQueue: [...state.originalQueue, ...songs],
    })),

  // setCurrentSong: (song, index) => {
  //   audioService.load(song);

  //   set({
  //     currentSong: song,
  //     currentIndex: index,
  //     isPlaying: true,
  //   });

  //   audioService.play();
  // },

  playPreviousSong: async () => {
    const { queue, currentIndex } = get();
    if (currentIndex <= 0) return;
    const prevIndex = currentIndex - 1;
    const prevSong = queue[prevIndex];
    try {
    await loadSongWithUrl(prevSong);
    audioService.play();

    set({
      currentSong: prevSong,
      currentIndex: prevIndex,
      isPlaying: true,
    });
    console.log(queue);
  } catch (error) {
    console.error("playNexSong failed: ", error);
  }
  },

  playNextSong: async () => {
    const { queue } = get();
    if (queue.length === 0) return;
    const nextSong = queue[0];
    try {
    await loadSongWithUrl(nextSong);
    audioService.play();

    set((state) => ({
      currentSong: nextSong,
      queue: state.queue.slice(1),
      isPlaying: true,
    }));
    console.log(queue);
  } catch (error) {
    console.error("playNexSong failed: ", error);
  }
  },

  toggleShuffleMode: () => {
  const { shuffledMode, queue, originalQueue} = get();

  if (!shuffledMode) {
    set({
      queue: shuffle(queue),
      shuffledMode: true,
    });
  } else {
    set({
      queue: [...originalQueue],
      shuffledMode: false,
    });
  }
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