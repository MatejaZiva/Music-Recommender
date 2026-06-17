import Playlist from "../../models/Playlist"
import { song1, song2, song3 } from "../song/mockSongs"
const playlist1 = new Playlist({
    id: 1,
    name: "Rock Playlist 1",
    user: {id, name},
    cover: "./Rock - Cover.png",
    songs: [song1.id, song3.id],
    visibility: "Public"
    
}),

const playlist2 = new Playlist({
    id: 2,
    name: "Rock Playlist 2",
    user: "Neko",
    cover: "./Rock2 - Cover.jpg",
    songs: [song2.id],
    visibility: "Public"
}),


export const mockPlaylists =
[
    playlist1, playlist2
];