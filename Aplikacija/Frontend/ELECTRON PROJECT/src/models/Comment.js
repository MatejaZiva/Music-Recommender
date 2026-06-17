export default class Comment
{
    constructor({
        id = null, //dobija pri Registraciji
        text = null, //dobija pri Registraciji //upisuje
        user = null,
        songId = null,
        createdAt = null //dobija pri Registraciji //upisuje
    } = {})
    {
        this.id = id;
        this.text = text;
        this.user = user;
        this.songId = songId;
        this.createdAt = createdAt;
    }
    

}

// TODO: promeni ove atribute, po potrebi
