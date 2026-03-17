const SMART_DARK_BACKGROUND = [26, 26, 26] as const;
const SMART_DARK_TEXT = [255, 255, 255] as const;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function rgbToHsl(red: number, green: number, blue: number) {
  const r = red / 255;
  const g = green / 255;
  const b = blue / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let hue = 0;
  const lightness = (max + min) / 2;
  const saturation =
    delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));

  if (delta !== 0) {
    switch (max) {
      case r:
        hue = ((g - b) / delta) % 6;
        break;
      case g:
        hue = (b - r) / delta + 2;
        break;
      default:
        hue = (r - g) / delta + 4;
        break;
    }

    hue *= 60;
    if (hue < 0) {
      hue += 360;
    }
  }

  return { hue, lightness, saturation };
}

function hslToRgb(hue: number, saturation: number, lightness: number) {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const scaledHue = hue / 60;
  const secondComponent = chroma * (1 - Math.abs((scaledHue % 2) - 1));
  let red = 0;
  let green = 0;
  let blue = 0;

  if (scaledHue >= 0 && scaledHue < 1) {
    red = chroma;
    green = secondComponent;
  } else if (scaledHue < 2) {
    red = secondComponent;
    green = chroma;
  } else if (scaledHue < 3) {
    green = chroma;
    blue = secondComponent;
  } else if (scaledHue < 4) {
    green = secondComponent;
    blue = chroma;
  } else if (scaledHue < 5) {
    red = secondComponent;
    blue = chroma;
  } else {
    red = chroma;
    blue = secondComponent;
  }

  const match = lightness - chroma / 2;

  return {
    blue: Math.round((blue + match) * 255),
    green: Math.round((green + match) * 255),
    red: Math.round((red + match) * 255),
  };
}

function mixChannel(source: number, target: number, strength: number) {
  return Math.round(source + (target - source) * strength);
}

function remapNeutralLuminance(luminance: number) {
  const normalized = clamp(luminance / 255, 0, 1);
  const inverted = 1 - normalized;
  const curved = Math.pow(inverted, 0.62);

  return clamp(26 + curved * 229, 26, 255);
}

export function clampScale(value: number, min: number, max: number) {
  return clamp(value, min, max);
}

export function applySmartDarkMode(imageData: ImageData) {
  const { data } = imageData;

  for (let offset = 0; offset < data.length; offset += 4) {
    const alpha = data[offset + 3];

    if (alpha === 0) {
      data[offset] = SMART_DARK_BACKGROUND[0];
      data[offset + 1] = SMART_DARK_BACKGROUND[1];
      data[offset + 2] = SMART_DARK_BACKGROUND[2];
      data[offset + 3] = 255;
      continue;
    }

    const red = data[offset];
    const green = data[offset + 1];
    const blue = data[offset + 2];
    const maxChannel = Math.max(red, green, blue);
    const minChannel = Math.min(red, green, blue);
    const chroma = maxChannel - minChannel;
    const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    const grayscaleLike = chroma < 24;

    if (grayscaleLike) {
      // Continuous luminance remap keeps anti-aliased text edges crisp and readable.
      const remapped = remapNeutralLuminance(luminance);
      data[offset] = Math.round(remapped);
      data[offset + 1] = Math.round(remapped);
      data[offset + 2] = Math.round(remapped);
      data[offset + 3] = 255;
      continue;
    }

    const { hue, lightness, saturation } = rgbToHsl(red, green, blue);
    const softenedSaturation = clamp(saturation * 0.5 + 0.08, 0.08, 0.58);
    const darkModeLightness = clamp(0.87 - lightness * 0.71, 0.2, 0.87);
    const recolored = hslToRgb(hue, softenedSaturation, darkModeLightness);
    const paperBias = clamp((luminance - 178) / 78, 0, 1);
    const textBias = clamp((145 - luminance) / 145, 0, 1);

    data[offset] = mixChannel(
      mixChannel(recolored.red, SMART_DARK_BACKGROUND[0], paperBias * 0.84),
      SMART_DARK_TEXT[0],
      textBias * 0.25,
    );
    data[offset + 1] = mixChannel(
      mixChannel(recolored.green, SMART_DARK_BACKGROUND[1], paperBias * 0.84),
      SMART_DARK_TEXT[1],
      textBias * 0.25,
    );
    data[offset + 2] = mixChannel(
      mixChannel(recolored.blue, SMART_DARK_BACKGROUND[2], paperBias * 0.88),
      SMART_DARK_TEXT[2],
      textBias * 0.25,
    );
    data[offset + 3] = 255;
  }
}