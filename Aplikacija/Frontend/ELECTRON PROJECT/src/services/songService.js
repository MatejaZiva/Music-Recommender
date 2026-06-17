import Song from "../models/Song";

export function createSongsFromFiles(files) {
  return files.map((file) =>
    new Song({
      id: crypto.randomUUID(),
      name: file.name,
      file,
      url: URL.createObjectURL(file)
    })
  );
}