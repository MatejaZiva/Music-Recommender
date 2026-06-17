import Song from "../../models/Song"
import cover1 from "../In Utero - Cover.png"
import cover2 from "../Dirt - Cover.jpg"


export const song1 = new Song({
    id: 1,
    name: "All Apologies",
    artist: "Nirvana",
    album: "In Utero",
    genre: "Rock",
    url: "/songs/song1.mp3",
    cover: cover1
})

export const song2 = new Song({
    id: 2,
    name: "Dumb",
    artist: "Nirvana",
    album: "In Utero",
    genre: "Rock",
    url: "/songs/song2.mp3",
    cover: cover1
})
    
export const song3 = new Song({
    id: 3,
    name: "Down in a Hole",
    artist: "Alice in Chains",
    album: "Dirt",
    genre: "Rock",
    url: "/songs/song3.mp3",
    cover: cover2
})


export const mockSongs =
[
    song1, song2, song3
];