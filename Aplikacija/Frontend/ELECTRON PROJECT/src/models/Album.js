export default class Album
{
    constructor({
        id = null,
        name = null,
        artist = null,
        cover = null,
        date = null,
        songs = null, // = []
        genre = null,
        coverPreview = null
    } = {})
    {
        this.id = id;
        this.name = name;
        this.artist = artist;
        this.cover = cover;
        this.coverPreview = coverPreview;
        this.date = date;
        this.songs = songs;
        this.genre = genre;
    }
    

}

// TODO: promeni ove atribute, po potrebi
