import { create } from "zustand";
import audioService from "../services/audioService";
import { apiFetch } from "../api/apiClient";
import { logoutUser } from "../api/logout";
import { shuffle as shuffleArray } from "../utils/shuffleAlgo";
import { devtools } from "zustand/middleware";

let currentAudioBlobUrl = null;

const loadSongWithUrl = async (song) => {
  const res = await apiFetch(`https://192.168.1.30:3000/song/temp/${song.id}`);

  if (!res.ok) throw new Error("No permission");
  const data = await res.json();
  console.log(data);

  const audioEndpoint = `https://192.168.1.30:3000/song/play?songId=${data.songId}&expDate=${data.expDate}&signature=${data.signature}`;

  const audioRes = await apiFetch(audioEndpoint, {
    method: "GET",
  });
  console.log(audioRes);

  if (!audioRes.ok) throw new Error("Ne mogu da skinem audio fajl");

  const blob = await audioRes.blob();

  if (currentAudioBlobUrl) {
    URL.revokeObjectURL(currentAudioBlobUrl);
  }

  currentAudioBlobUrl = URL.createObjectURL(blob);

  await audioService.load({
    ...song,
    url: currentAudioBlobUrl,
  });

  return currentAudioBlobUrl;
};

const useStore = create(
  devtools((set, get) => {
    audioService.onEnded = () => {
      const { loopMode } = get();

      if (loopMode === "one") {
        audioService.setTime(0);
        audioService.play();
      } else {
        get().playNextSong();
      }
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
      // Izbačeno je stanje shuffle jer je sada u pitanju samo akcija
      timeSyncStarted: false,
      loopMode: "off",

      swatches: null,
      setSwatches: (swatches) => set({ swatches: swatches }),

      currentRoute: null,
      setCurrentRoute: (route) => set({ currentRoute: route }),
      previousRoute: null,
      setPreviousRooute: (route) => set({ previousRoute: route }),

      //FRIENDS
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

      //NOTIFICATIONS
      notifications: [],
      unreadNotificationCount: 0,
      setNotifications: (notifications) => set({ notifications }),
      setUnreadNotificationCount: (count) =>
        set({ unreadNotificationCount: count }),

      //USER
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
          originalQueue: songList,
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
        try {
          await logoutUser();
        } catch (err) {
          console.error("Logout failed na backendu:", err);
        } finally {
          audioService.pause();
          if (currentAudioBlobUrl) {
            URL.revokeObjectURL(currentAudioBlobUrl);
            currentAudioBlobUrl = null;
          }

          import("../services/socketConnectionService")
            .then(({ disconnectSocket }) => disconnectSocket())
            .catch((err) => console.error("Greška pri gašenju soketa:", err));

          import("../services/socketService")
            .then(({ unregisterSocketListeners }) =>
              unregisterSocketListeners(),
            )
            .catch((err) =>
              console.error("Greška pri brisanju listenera:", err),
            );

          import("./useNotificationStore")
            .then(({ default: useNotificationStore }) => {
              useNotificationStore.getState().clearAllNotifications();
            })
            .catch((err) =>
              console.error("Greška pri brisanju notifikacija:", err),
            );

          set({
            user: null,
            typeOfUser: null,
            isAuthenticated: false,
            accessToken: null,

            // Audio i Plejer
            timeSyncStarted: false,
            queue: [],
            originalQueue: [],
            currentSong: null,
            currentIndex: -1,
            isPlaying: false,
            time: 0,
            duration: 0,
            loopMode: "off",
            currentAlbum: null,

            friends: [],
            friendRequests: [],
            sentRequests: [],
            lastSeenFriendRequestCount: 0,
            notifications: [],
            unreadNotificationCount: 0,
            likedSongs: [],
            playlists: [],
            topSongs: [],
            topAlbum: null,
            albums: [],
          });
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
        const { originalQueue, currentIndex, time } = get();

        if (time > 3) {
          audioService.setTime(0);
          return;
        }

        if (currentIndex <= 0) {
          if (get().loopMode === "all" && originalQueue.length > 0) {
            const lastIndex = originalQueue.length - 1;
            const prevSong = originalQueue[lastIndex];

            set({
              currentSong: prevSong,
              queue: [],
              currentIndex: lastIndex,
              isPlaying: true,
            });

            try {
              await loadSongWithUrl(prevSong);
              audioService.play();
            } catch (err) {
              console.error(err);
            }
          }
          return;
        }

        const prevIndex = currentIndex - 1;
        const prevSong = originalQueue[prevIndex];
        const newQueue = originalQueue.slice(prevIndex + 1);

        set({
          currentSong: prevSong,
          queue: newQueue,
          currentIndex: prevIndex,
          isPlaying: true,
        });

        try {
          await loadSongWithUrl(prevSong);
          audioService.play();
        } catch (error) {
          console.error("playPreviousSong failed: ", error);
        }
      },

      playNextSong: async () => {
        const { queue, originalQueue, loopMode, currentIndex } = get();

        if (queue.length === 0) {
          if (loopMode === "all" && originalQueue.length > 0) {
            // Ako je uključeno ponavljanje, jednostavno vraćamo red na originalQueue (od prve pesme)
            let resetQueue = [...originalQueue];
            const nextSong = resetQueue[0];
            const newQueue = resetQueue.slice(1);

            set({
              currentSong: nextSong,
              queue: newQueue,
              currentIndex: 0,
              isPlaying: true,
            });

            try {
              await loadSongWithUrl(nextSong);
              audioService.play();
            } catch (error) {
              console.error("playNextSong loop failed: ", error);
            }
            return;
          }

          set({ isPlaying: false });
          audioService.pause();
          return;
        }

        const nextSong = queue[0];
        const newQueue = queue.slice(1);

        set({
          currentSong: nextSong,
          queue: newQueue,
          currentIndex: currentIndex + 1,
          isPlaying: true,
        });

        try {
          await loadSongWithUrl(nextSong);
          audioService.play();
        } catch (error) {
          console.error("playNextSong failed: ", error);
        }
      },

      playQueueSong: async (queueIndex) => {
        const { queue, originalQueue } = get();

        const songToPlay = queue[queueIndex];

        const newQueue = queue.slice(queueIndex + 1);

        const newCurrentIndex = originalQueue.findIndex(
          (s) => s.id === songToPlay.id,
        );

        set({
          currentSong: songToPlay,
          queue: newQueue,
          currentIndex:
            newCurrentIndex !== -1 ? newCurrentIndex : get().currentIndex,
          isPlaying: true,
        });

        try {
          await loadSongWithUrl(songToPlay);
          audioService.play();
        } catch (err) {
          console.error("playQueueSong failed: ", err);
        }
      },

      // IZMENJENA FUNKCIJA: Samo promeni redosled u nizu, bez čuvanja boolean "shuffle" u state-u
      setShuffle: () => {
        const { queue } = get();
        set({
          queue: shuffleArray([...queue]),
        });
      },

      toggleLoop: () =>
        set((state) => {
          const nextMode =
            state.loopMode === "off"
              ? "all"
              : state.loopMode === "all"
              ? "one"
              : "off";
          return { loopMode: nextMode };
        }),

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
  }),
);

export default useStore;