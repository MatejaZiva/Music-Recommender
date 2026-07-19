let albums = [];

export const musicRepository = {
  getAlbums() {
    return albums;
  },

addAlbum(album) {
  const newAlbum = {
    ...album,
    songs: album.songs || []
  };

  albums.push(newAlbum);
  return newAlbum;
},

  getAlbumById(id) {
    return albums.find(a => a.id === id);
  },

  addSongsToAlbum(albumId, songs) {

  const album = albums.find(a => a.id === albumId);

  if (!album) {
    return null;
  }

  album.songs.push(...songs);


  return album;
},

  clear() {
    albums = [];
  }
};