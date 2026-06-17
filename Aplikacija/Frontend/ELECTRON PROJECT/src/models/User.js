export default class User
{
    constructor({
        id = null, //dobija pri Registraciji
        name = null, //dobija pri Registraciji //upisuje
        username = null, //dobija pri Registraciji //upisuje
        email = null, 
        password = null, //dobija pri Registraciji //upisuje
        typeOfUser = null, //dobija pri Registraciji //upisuje
        playlists = null, //= [],
        albums = null, // = [],
        icon = null, //dobija pri Registraciji
        banner = null,
        friends = null, // = [],
        favouriteSongs = null, // = [],
        topSongs = null,
        favouriteAlbum = null,
        statistics = null,
        mostPlayedSongs = null
    } = {})
    {
        this.id = id;
        this.topSongs = topSongs;
        this.username = username;
        this.name = name;
        this.email = email;
        this.password = password;
        this.typeOfUser = typeOfUser;
        this.playlists = playlists;
        this.albums = albums;
        this.icon = icon;
        this.banner = banner;
        this.friends = friends;
        this.favouriteSongs = favouriteSongs;
        this.favouriteAlbum = favouriteAlbum;
        this.statistics = statistics;
        this.mostPlayedSongs = mostPlayedSongs;
    }
    

}

// TODO: promeni ove atribute, po potrebi
