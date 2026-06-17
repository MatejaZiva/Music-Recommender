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
  console.log("Adding songs to album:", albumId);

  const album = albums.find(a => a.id === albumId);

  if (!album) {
    console.log("Album not found!");
    return null;
  }

  album.songs.push(...songs);

  console.log("Album after add:", album);

  return album;
},

  clear() {
    albums = [];
  }
};