export default class Playlist
{
    constructor({
        id = null,
        name = null,
        user = null,
        cover = null,
        date = null,
        songs = null, // = [],
        visibility = null
    } = {})
    {
        this.id = id;
        this.name = name;
        this.user = user;
        this.cover = cover;
        this.date = date;
        this.songs = songs;
        this.visibility = visibility;
    }
    

}

// TODO: promeni ove atribute, po potrebi
//! OBAVEZNO 
//? DSDSDSADf
//