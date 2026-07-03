import { create } from "zustand";
import audioService from "../services/audioService";
import { apiFetch } from "../api/apiClient";
import { logoutUser } from "../api/logout";
import { shuffle as shuffleArray } from "../utils/shuffleAlgo";

const loadSongWithUrl = async (song) => {
  const res = await apiFetch(`https://192.168.1.30:3000/song/temp/${song.id}`);

  if (!res.ok) throw new Error("No permission");
  const data = await res.json();

  const audioUrl = `https://192.168.1.30:3000/song/play?songId=${data.songId}&expDate=${data.expDate}&signature=${data.signature}`;

  await audioService.load({
    ...song,
    url: audioUrl,
  });

  return audioUrl;
};

const useStore = create((set, get) => {
  audioService.onEnded = () => {
    get().playNextSong();
  };
  audioService.onExpiredUrl = async () => {
  const { currentSong } = get();
  if (!currentSong) return;

  const currentTime = audioService.getCurrentTime();

  try {
    await loadSongWithUrl(currentSong);

    audioService.setTime(currentTime);

    await audioService.play();
  } catch (err) {
    console.error("Failed to refresh expired URL:", err);
  }
  
};

  return {
    queue: [],
    originalQueue: [],
    currentSong: null,
    isPlaying: false,
    volume: 0.5,
    time: 0,
    duration: 0,
    currentIndex: -1,
    shuffle: false,
    timeSyncStarted: false,

    
    swatches: null,
    setSwatches: (swatches) => set({swatches: swatches}),

    currentRoute: null,
    setCurrentRoute: (route) => set({ currentRoute: route }),
    previousRoute: null,
    setPreviousRooute: (route) => set({ previousRoute: route }),

    friends: [],
    friendRequests: [],
    sentRequests: [],
    lastSeenFriendRequestCount: 0,
    setFriends: (friends) => set({ friends }),
    setFriendRequests: (friendRequests) => set({ friendRequests }),
    setSentRequests: (sentRequests) => set({ sentRequests }),
    setLastSeenFriendRequestCount: (c) =>
      set({ lastSeenFriendRequestCount: c }),
    removeFriendRequest: (id) =>
      set((state) => ({
        friendRequests: state.friendRequests.filter((r) => r.id !== id),
      })),

    user: null,
    typeOfUser: null,
    accessToken: null,
    isAuthenticated: false,
    likedSongs: [],
    playlists: [],
    topSongs: [],
    topAlbum: null,

    playlistVersion: 0,
    refreshPlaylists: () =>
      set((state) => ({
        playlistVersion: state.playlistVersion + 1,
      })),

    albums: [],
    setAlbums: (albums) => set({ albums }),
    currentAlbum: null,
    setCurrentAlbum: (album) =>
      set({
        currentAlbum: { ...album, songs: [...album.songs] },
        queue: [...album.songs],
        originalQueue: [...album.songs],
      }),

    playFromList: async (songList, startIndex) => {
      const song = songList[startIndex];
      const upcomingQueue = songList.slice(startIndex + 1);

      set({
        queue: upcomingQueue,
        originalQueue: upcomingQueue,
        currentSong: song,
        currentIndex: startIndex,
        isPlaying: true,
      });

      try {
        await loadSongWithUrl(song);
        audioService.play();

        if (!get().timeSyncStarted) {
          audioService.startTimeSync((t) => set({ time: t }));
          set({ timeSyncStarted: true });
        }
      } catch (err) {
        console.error("playFromList failed:", err);
      }
    },

    playSong: async (song, index) => {
      try {
        await loadSongWithUrl(song);
        audioService.play();

        if (!get().timeSyncStarted) {
          audioService.startTimeSync((t) => set({ time: t }));
          set({ timeSyncStarted: true });
        }

        set({
          currentSong: song,
          currentIndex: index !== undefined ? index : -1,
          isPlaying: true,
        });
      } catch (err) {
        console.error("playSong failed:", err);
      }
    },

    setUser: (user, accessToken) =>
      set({ user, accessToken, isAuthenticated: true }),

    logout: async () => {
      ("LOGOUT CALLED");
      try {
        await logoutUser();
        audioService.pause();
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

    setDuration: (duration) => set({ duration }),

    changeVolume: (volume) => {
      audioService.setVolume(volume);
      set({ volume });
    },

    setTime: (time) => set({ time }),

    seek: (t) => {
      audioService.setTime(t);
      set({ time: t });
    },

    setAccessToken: (accessToken) => set({ accessToken }),

    setQueue: (songs) => set({ queue: songs }),

    addToQueue: (song) =>
      set((state) => ({
        queue: [...state.queue, song],
        originalQueue: [...state.originalQueue, song],
      })),

    addSongs: (songs) =>
      set((state) => ({
        queue: [...state.queue, ...songs],
        originalQueue: [...state.originalQueue, ...songs],
      })),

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
      } catch (error) {
        console.error("playPreviousSong failed: ", error);
      }
    },

    playNextSong: async () => {
      const { queue } = get();

      if (queue.length === 0) {
        set({ isPlaying: false });
        audioService.pause();
        return;
      }

      const nextSong = queue[0];
      const newQueue = queue.slice(1);

      set({
        currentSong: nextSong,
        queue: newQueue,
        isPlaying: true,
      });

      try {
        await loadSongWithUrl(nextSong);
        audioService.play();
      } catch (error) {
        console.error("playNextSong failed: ", error);
      }
    },

    setShuffle: () => {
      const { queue } = get();

      set({
        queue: shuffleArray([...queue]),
        shuffle: true,
      });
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

    deleteFromQueue: (index) =>
      set((state) => {
        const itemToDelete = state.queue[index];

        const newQueue = [...state.queue];
        newQueue.splice(index, 1);

        const newOriginalQueue = [...state.originalQueue];

        const origIndex = newOriginalQueue.findIndex(
          (s) => s.id === itemToDelete.id,
        );
        if (origIndex !== -1) {
          newOriginalQueue.splice(origIndex, 1);
        }

        return {
          queue: newQueue,
          originalQueue: newOriginalQueue,
        };
      }),
  };
});

export default useStore;
