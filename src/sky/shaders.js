// Programs that run on the graphics card. They turn Roman's stored brightness into colour for each screen pixel.

export const VERTEX_SHADER = `#version 300 es
in vec2 corner;
uniform vec4 tileBox;        // where this tile sits on screen: left, bottom, right, top
out vec2 tilePosition;       // 0 to 1 across the tile

void main() {
  tilePosition = corner;
  gl_Position = vec4(mix(tileBox.xy, tileBox.zw, corner), 0., 1.);
}`;

/** Every tile carries a border this wide, copied from its neighbours, so smoothing works across the joins. */
export const TILE_BORDER = 6;

export const FRAGMENT_SHADER = `#version 300 es
precision highp float;
precision highp isampler2D;
in vec2 tilePosition;
out vec4 screenColour;

uniform isampler2D filter0, filter1, filter2, filter3;
uniform vec4 noise;          // each filter's noise, so all four share one brightness scale
uniform vec4 gain;           // the mixer's sliders
uniform vec3 filterColour[4];
uniform float brightnessShare; // above 0: filter2 sets the brightness and the detail, the others only the colour
uniform float brightnessScale; // puts filter2 on the same scale as the colour mix
uniform float stretch;       // how strongly faint light is lifted
uniform float noiseCut;      // light fainter than this, in units of noise, fades to black
uniform float noiseLevel;    // 1 at full resolution, less on averaged tiles, which are less noisy
uniform float rawPixels;     // 1: show the camera's own square pixels
uniform float detail;        // 1: quieten noise fully (sharpest level), 0: leave as is
uniform float quickBlur;     // 1: cheap version, used under tiles that are still loading
uniform float tileSize;
uniform float opacity;
uniform vec4 colourWindow;   // left, bottom, right, top in drawing pixels: always in colour
uniform float greyOutside;   // 1: black and white outside that window, 0: colour everywhere

const int NO_DATA = -32768;

// Single pixels that cannot be real sky are stored 20000 higher (data/bad_pixels.py finds them). The smooth view
// skips them, like pixels with no data, and lets their neighbours fill the gap. The raw view shows them as they are.
const int BAD_PIXEL_ABOVE = 15000;
bool isUsable(int stored) { return stored != NO_DATA && stored <= BAD_PIXEL_ABOVE; }

// Stored values are log-like. Blending happens in that scale, because blending true
// brightness leaves ripples in the steep centres of galaxies.
float decode(float stored) { return 10. * sinh(stored / 240.); }

int storedAt(isampler2D tile, ivec2 pixel) {
  return texelFetch(tile, pixel + ${TILE_BORDER}, 0).r; // the border is wide enough for every sample below
}

// Overexposed star centres are stored 20000 lower, together with the level around them.
float fillOverexposed(int stored) { return float(stored < -15000 ? stored + 20000 : stored); }

float rawBrightness(isampler2D tile, vec2 position) {
  int stored = storedAt(tile, ivec2(position));
  return stored < -15000 ? 0. : decode(float(stored > BAD_PIXEL_ABOVE ? stored - 20000 : stored));
}

// Four samples instead of 25.
float quickBrightness(isampler2D tile, vec2 position) {
  ivec2 firstPixel = ivec2(floor(position));
  vec2 between = fract(position);
  float total = 0., totalWeight = 0.;
  for (int n = 0; n < 4; n++) {
    ivec2 offset = ivec2(n & 1, n >> 1);
    int stored = storedAt(tile, firstPixel + offset);
    if (!isUsable(stored)) continue;
    vec2 weights = mix(1. - between, between, vec2(offset));
    total += fillOverexposed(stored) * weights.x * weights.y;
    totalWeight += weights.x * weights.y;
  }
  return totalWeight < .1 ? 0. : decode(total / totalWeight);
}

// The Mitchell filter: joins pixels smoothly, without blurring them or leaving a grid.
float mitchell(float x) {
  x = abs(x);
  if (x < 1.) return (7. * x * x * x - 12. * x * x + 16. / 3.) / 6.;
  if (x < 2.) return (-7. / 3. * x * x * x + 12. * x * x - 20. * x + 32. / 3.) / 6.;
  return 0.;
}

// The camera's pixels are twice as wide as the archive's, so every second archive pixel can be a little brighter.
// Enlarged, that shows as a fine grid. This curve weighs odd and even pixels equally, which cancels it exactly.
float evenOut(float x) {
  return abs(x) < 2. ? .25 + .25 * cos(x * 1.5707963) : 0.;
}

float sharpness; // 1: zoomed out, keep every detail. 0: enlarged, no grid. Set in main()
float fineWeightAt(float x) { return mix(evenOut(x), mitchell(x), sharpness); }

// Brightness here, averaged two ways: x keeps all the detail, y is much wider and far less noisy.
// The archive's pixels are half the size of the camera's, so noise comes in clumps a few pixels wide.
// The wide average has to be wider than those clumps. It reads every second pixel, to stay fast.
vec2 smoothBrightness(isampler2D tile, vec2 position) {
  ivec2 corner = ivec2(floor(position)), evenCorner = 2 * ivec2(floor(position / 2.));
  float fineTotal = 0., fineWeight = 0., wideTotal = 0., wideWeight = 0.;
  for (int y = -1; y <= 2; y++) for (int x = -1; x <= 2; x++) {
    ivec2 pixel = corner + ivec2(x, y);
    int stored = storedAt(tile, pixel);
    if (!isUsable(stored)) continue;
    vec2 offset = vec2(pixel) - position;
    float weight = fineWeightAt(offset.x) * fineWeightAt(offset.y);
    fineTotal += fillOverexposed(stored) * weight; fineWeight += weight;
  }
  for (int y = -2; y <= 3; y++) for (int x = -2; x <= 3; x++) {
    ivec2 pixel = evenCorner + 2 * ivec2(x, y);
    vec2 offset = vec2(pixel) - position;
    float weight = max(0., 1. - dot(offset, offset) / 36.); // reaches zero 6 pixels away, so no sample is cut off
    if (weight == 0.) continue;
    int stored = storedAt(tile, pixel);
    if (!isUsable(stored)) continue;
    weight *= weight;
    wideTotal += fillOverexposed(stored) * weight; wideWeight += weight;
  }
  if (wideWeight < .3) return vec2(0.);
  float wide = decode(wideTotal / wideWeight);
  return vec2(fineWeight > .3 ? decode(fineTotal / fineWeight) : wide, wide);
}

vec2 brightness(isampler2D tile) {
  vec2 position = tilePosition * tileSize;
  if (rawPixels > .5) return vec2(rawBrightness(tile, position));
  position -= .5;
  return quickBlur > .5 ? vec2(quickBrightness(tile, position)) : smoothBrightness(tile, position);
}

vec3 mixFilters(vec4 light) {
  return light.x * filterColour[0] + light.y * filterColour[1] + light.z * filterColour[2] + light.w * filterColour[3];
}

// How clearly there is light, in units of noise. The filters are judged together: judged one by one, each gives
// a galaxy a different ragged edge, which looks like coloured confetti.
float clarityOf(vec4 light, vec4 isOn) {
  light *= isOn;
  float strongest = max(max(light.x, light.y), max(light.z, light.w));
  float together = dot(light, isOn) / sqrt(max(1., dot(isOn, isOn)));
  return max(together, strongest * .7) / noiseLevel;
}

const float FADE_RANGE = 2.;       // higher: faint light fades sooner
const float COLOUR_STRENGTH = .78; // full strength looks like neon: real light in these filters overlaps

float average(vec3 colour) { return (colour.r + colour.g + colour.b) / 3.; }

void main() {
  sharpness = smoothstep(.35, .9, abs(dFdx(tilePosition.x)) * tileSize); // archive pixels per screen pixel
  ivec2 pixel = ivec2(tilePosition * tileSize);
  bool empty = storedAt(filter0, pixel) == NO_DATA && storedAt(filter1, pixel) == NO_DATA
            && storedAt(filter2, pixel) == NO_DATA && storedAt(filter3, pixel) == NO_DATA;
  if (empty) discard;

  vec4 scale = noise * gain;
  vec4 isOn = vec4(greaterThan(scale, vec4(0.)));
  mat4x2 both = mat4x2(
    isOn.x > 0. ? brightness(filter0) : vec2(0.),
    isOn.y > 0. ? brightness(filter1) : vec2(0.),
    isOn.z > 0. ? brightness(filter2) : vec2(0.),
    isOn.w > 0. ? brightness(filter3) : vec2(0.));
  mat2x4 byWidth = transpose(both);
  vec4 fine = byWidth[0], wide = byWidth[1];

  float clarity = clarityOf(wide, isOn);
  // The filter that only sets brightness says nothing about colour.
  float colourClarity = brightnessShare > 0. ? clarityOf(wide, vec4(isOn.xy, 0., isOn.w)) : clarity;

  // Clear light keeps all its detail. Where there is little but noise, fade to the wider average.
  float keepDetail = rawPixels > .5 ? 1. : mix(1., smoothstep(2., 12., clarity), detail);
  vec3 colour = mixFilters(mix(wide, fine, keepDetail) * scale);
  float intensity = average(colour);
  float wideIntensity = average(mixFilters(wide * scale)); // the same, from the calm average only

  float faintest = noiseCut * average(mixFilters(scale));

  // The wide filter collects the most light, so it gives the cleanest detail. NASA's own pictures do this too.
  // Where it has no measurement, the colour filters keep doing the whole job.
  // A raw pixel can measure exactly zero, so there the stored value itself says whether it was measured.
  bool hasWideFilter = rawPixels > .5 ? storedAt(filter2, pixel) > -15000 : wide.z != 0.;
  if (brightnessShare > 0. && hasWideFilter) {
    float colourShare = max(0., 1. - brightnessShare);
    intensity = intensity * colourShare + mix(wide.z, fine.z, keepDetail) * brightnessScale * brightnessShare;
    wideIntensity = wideIntensity * colourShare + wide.z * brightnessScale * brightnessShare;
    faintest = faintest * colourShare + noiseCut * brightnessScale * brightnessShare;
  }
  intensity = max(0., intensity);

  // Fade out light too faint to trust. The calm average decides, over a long range: judged pixel by pixel,
  // the soft outskirts of a galaxy break up into crumbs.
  if (faintest > 0.) {
    float trust = (rawPixels > .5 ? intensity : max(0., wideIntensity)) / faintest;
    intensity *= trust * trust / (trust * trust + FADE_RANGE);
  }

  // A colour needs more light than a shape does. Take it from the wider average until the light is
  // strong, and fade to grey where it is too faint to say what colour it is.
  if (rawPixels < .5) {
    colour = mix(mixFilters(wide * scale), colour, smoothstep(8., 40., colourClarity));
    colour = mix(vec3(max(0., average(colour))), colour, smoothstep(.7, 3.5, colourClarity));
  }
  colour = max(vec3(0.), colour);
  if (rawPixels < .5) colour = mix(vec3(average(colour)), colour, COLOUR_STRENGTH);
  float colourLight = average(colour);
  colour /= colourLight + 1e-9;
  // Light in the wide filter with next to none in the others has no known colour: show it grey, never as a black hole.
  if (brightnessShare > 0.) colour = mix(vec3(1.), colour, smoothstep(0., .2, colourLight / max(intensity, 1e-6)));

  // One brightness curve for all three channels keeps the colours honest.
  colour *= asinh(intensity * stretch) / asinh(900. * stretch);

  // Overexposed centres go white, as film does.
  float brightest = max(colour.r, max(colour.g, colour.b));
  if (brightest > 1.) colour = mix(colour / brightest, vec3(1.), 1. - exp(1.4 * (1. - brightest)));

  bool inWindow = all(greaterThan(gl_FragCoord.xy, colourWindow.xy)) && all(lessThan(gl_FragCoord.xy, colourWindow.zw));
  if (!inWindow) colour = mix(colour, vec3((colour.r + colour.g + colour.b) / 3.), greyOutside);

  screenColour = vec4(pow(colour, vec3(.8)), opacity);
}`;
