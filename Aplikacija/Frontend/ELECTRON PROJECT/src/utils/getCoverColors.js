// Node
import { Vibrant } from "node-vibrant/browser";


export async function getCoverColors(imgElement) {
  if (!imgElement) return null;

  try {
    const palette = await Vibrant.from(imgElement).getPalette();

    return {
      palette: {
        vibrant: palette.Vibrant
          ? `rgb(${palette.Vibrant.rgb.join(",")})`
          : null,

        darkVibrant: palette.DarkVibrant
          ? `rgb(${palette.DarkVibrant.rgb.join(",")})`
          : null,

        lightVibrant: palette.LightVibrant
          ? `rgb(${palette.LightVibrant.rgb.join(",")})`
          : null,

        muted: palette.Muted
          ? `rgb(${palette.Muted.rgb.join(",")})`
          : null,

        darkMuted: palette.DarkMuted
          ? `rgb(${palette.DarkMuted.rgb.join(",")})`
          : null,

        lightMuted: palette.LightMuted
          ? `rgb(${palette.LightMuted.rgb.join(",")})`
          : null,
      }
    };
  } catch (err) {
    console.error("Vibrant greška:", err);
    return null;
  }
}