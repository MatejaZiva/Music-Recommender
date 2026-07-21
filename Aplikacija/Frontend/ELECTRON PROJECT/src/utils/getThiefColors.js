import { getPaletteSync } from "colorthief";

// Pomoćna funkcija: Konvertuje RGB u HSL
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return [h * 360, s, l];
}

// Pomoćna funkcija: Računa razliku između dve boje na krugu
function getHueDistance(h1, h2) {
  const diff = Math.abs(h1 - h2);
  return Math.min(diff, 360 - diff);
}

// Formatira RGB u CSS string
function rgbToString(rgb) {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

/**
 * Izvlači vibrantne i tamne boje sa slike
 */
export function getThiefColors(imgElement, swatches = 12) {
  if (!imgElement) return null;

  try {
    // KORISTIMO TVOJ METOD KOJI RADI: Nema new ColorThief() gluposti
    const palette = getPaletteSync(imgElement, swatches);

    // Obogaćujemo paletu HSL vrednostima
    const enrichedColors = palette.map(rgb => {
      const [h, s, l] = rgbToHsl(rgb[0], rgb[1], rgb[2]);
      return { rgb, h, s, l };
    });

    const minSat = 0.4;
    const minLit = 0.25;
    const minHueDistance = 60;
    const maxDark = 0.3;

    // 1. BOJA: Vibrantna dominantna
    const vibrantColors = enrichedColors.filter(c => c.l > minLit && c.s > minSat);
    let color1;
    
    if (vibrantColors.length > 0) {
      color1 = vibrantColors[0]; 
    } else {
      const sortedByLightness = [...enrichedColors].sort((a, b) => b.l - a.l);
      color1 = sortedByLightness[0];
    }

    // 2. BOJA: Kontrastna vibrantna
    let color2 = color1; 
    if (vibrantColors.length > 1 && color1.s > 0) {
      let contrasting = vibrantColors.filter(c => getHueDistance(color1.h, c.h) > minHueDistance);
      
      if (contrasting.length > 0) {
        contrasting.sort((a, b) => getHueDistance(color1.h, b.h) - getHueDistance(color1.h, a.h));
        color2 = contrasting[0];
      } else {
        const differentColors = vibrantColors.filter(c => c.rgb.join(',') !== color1.rgb.join(','));
        if (differentColors.length > 0) {
          color2 = differentColors[0];
        }
      }
    }

    // 3. BOJA: Tamna boja
    const darkColors = enrichedColors.filter(c => c.l < maxDark);
    let color3;
    
    if (darkColors.length > 0) {
      color3 = darkColors[0];
    } else {
      const sortedByDarkness = [...enrichedColors].sort((a, b) => a.l - b.l);
      color3 = sortedByDarkness[0];
    }
    return {
      vibrant1: rgbToString(color1.rgb),
      vibrant2: rgbToString(color2.rgb),
      dark: rgbToString(color3.rgb),
      rawPalette: palette.map(rgbToString)
    };
  } catch (err) {
    console.error("ColorThief greška:", err);
    return null;
  }
}