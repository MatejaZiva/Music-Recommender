import * as mm from "music-metadata-browser";
import Song from "../models/Song";
import { parseCover } from "../services/parseCover";


function blobURL(file) {
  return URL.createObjectURL(file);
}

export async function parseSong(file) {
  const meta = await mm.parseBlob(file);
  const c = meta.common || {};
  const DEFAULT_COVER = "../assets/default-cover.jpg"
  const cover = parseCover(meta) || DEFAULT_COVER;

  return new Song({
    id: crypto.randomUUID(),
    name: c.title || file.name.replace(".mp3", ""),
    artist: c.artist || "",
    album: c.album || "",
    url: blobURL(file),
    cover,
    file,
  });
}