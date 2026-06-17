import User from "../../models/User"
import { song1, song2, song3 } from "../song/mockSongs"
import { mockSongs } from "../song/mockSongs"
import { album1, mockAlbums } from "../album/mockAlbums"
import icon1 from "./User1 - Icon.png"
import icon2 from "./User2 - Icon.png"
import banner1 from "./User1 - Banner.png"
export const user1 = new User({
    id: 1,
    name: "Nirvana",
    username: "Nirvana",
    typeOfUser: "Artist",
    albums: [album1.id], //ili albums [album1]
    icon: icon1,
    banner: banner1,
    topSongs: [song1, song2]
})

export const user2 = new User({
    id: 2,
    name: "'Zika",
    username: "Zika",
    typeOfUser: "Standard",
    playlists: [],
    icon: icon2,
    banner: banner2,
    favouriteSongs: [],
    statistics: null,
    mostPlayedSongs: []


})


export const mockUsers =
[
    user1, user2
];