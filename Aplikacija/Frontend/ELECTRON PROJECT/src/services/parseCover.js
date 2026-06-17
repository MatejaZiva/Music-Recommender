import * as mm from 'music-metadata-browser'

export function parseCover(metadata) {
  const picture = metadata.common.picture?.[0];
  console.log(metadata.common.lyrics?.[0]);

  if (!picture) return null;

  const blob = new Blob([picture.data], {
    type: picture.format || "image/jpeg"
  });

  const url = URL.createObjectURL(blob);

  return url;
}