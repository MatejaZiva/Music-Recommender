import Album from "../models/Album";

export function createAlbumFromForm(formData, cover, songs) {
  return new Album({
    artist: formData.get("artist"),
    name: formData.get("name"),
    date: formData.get("date"),
    cover,
    songs
  });
}

