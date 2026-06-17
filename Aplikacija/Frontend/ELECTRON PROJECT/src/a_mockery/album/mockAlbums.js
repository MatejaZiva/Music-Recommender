import { song1, song2, song3 } from "../song/mockSongs";
import cover1 from "../In Utero - Cover.png";
import cover2 from "../Dirt - Cover.jpg";
import Album from "../../models/Album";

export const album1 = new Album({
  id: 1,
  name: "In Utero",
  artist: "Nirvana",
  genre: "Rock",
  cover: cover1,
  songs: [song1, song2],
});

export const album2 = new Album({
  id: 2,
  artist: "Alice in Chains",
  name: "Dirt",
  genre: "Rock",
  cover: cover2,
  songs: [song3],
});

export const mockAlbums = [
  album1,
  album2,
];