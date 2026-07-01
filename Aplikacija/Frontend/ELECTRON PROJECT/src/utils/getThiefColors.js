import { getColorSync, getPaletteSync } from "colorthief";

/**
 * Convert RGB array -> CSS string
 */
function rgbToString(rgb) {
  if (!rgb) return null;
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

/**
 * Get dominant color + palette from image element
 */
export function getThiefColors(imgElement, size = 10) {
  if (!imgElement) return null;

  try {
    const dominant = getColorSync(imgElement);
    const palette = getPaletteSync(imgElement, size);

    return {
      dominant: rgbToString(dominant),

      palette: palette.map((rgb, i) => ({
        name: `color_${i}`,
        color: rgbToString(rgb),
        raw: rgb,
      })),
    };
  } catch (err) {
    console.error("ColorThief error:", err);
    return null;
  }
}