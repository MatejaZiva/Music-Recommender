export default class Song {
  constructor({
    id,
    name,
    artist,
    album,
    url,
    cover,
    file,
    genre,
  }) {
    this.id = id;
    this.name = name;
    this.artist = artist;
    this.album = album;
    this.url = url;
    this.cover = cover;
    this.file = file;
    this.genre = genre;
  }
}