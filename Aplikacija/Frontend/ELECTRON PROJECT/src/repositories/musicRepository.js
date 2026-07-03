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
  ("Adding songs to album:", albumId);

  const album = albums.find(a => a.id === albumId);

  if (!album) {
    ("Album not found!");
    return null;
  }

  album.songs.push(...songs);

  ("Album after add:", album);

  return album;
},

  clear() {
    albums = [];
  }
};