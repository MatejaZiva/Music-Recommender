import { parseSong } from "./parseSong";

export async function parseSongs(files) {
  const parsed = await Promise.all(
    files.map(file => parseSong(file))
  );

  return parsed;
}