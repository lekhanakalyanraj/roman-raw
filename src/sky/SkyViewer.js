import { FRAGMENT_SHADER, TILE_BORDER, VERTEX_SHADER } from './shaders';
import { NO_DATA, decodeBrightness } from './brightness';
import { clamp } from '@/math';
import { loadTiles } from './tileWorkers';
import { prefersReducedMotion } from '@/browser';

const MAX_ZOOM = 14; // screen pixels per archive pixel. Each is half as wide as a camera pixel.
const MAX_ZOOM_RAW_PIXELS = 40;
const TILE_FADE_MS = 260;
const MAX_REQUESTS = 6;
const MAX_TILES_KEPT = 150;
const EARLIER_PLACES_KEPT = 2;
const TILES_KEPT_PER_EARLIER_PLACE = 24; // about one screen, sharp
const COLOUR_FADE_MS = 260;

/**
 * Draws Roman's measured brightness directly on the graphics card.
 *
 * Positions (`centreX`, `centreY`) are in full-resolution Roman pixels, with y pointing up.
 * `zoom` is screen pixels per Roman pixel. The picture is stored as tiles at several levels:
 * level 0 is full resolution and each level above it is half as sharp.
 *
 * A "field" is one place on the sky. Up to four of its filters feed four "slots" in the shader.
 */
export class SkyViewer {
  constructor(canvas, field, filters, tilePath = '/data/tiles/') {
    this.canvas = canvas;
    this.field = field;
    this.setUpGraphics();

    this.tiles = new Map();
    this.earlierPlaces = new Map(); // tiles of the last few places, so going back shows them at once
    this.queue = [];
    this.arrivedTiles = [];
    this.activeRequests = 0;
    this.isHidden = false; // while another view covers the sky, it asks for no more tiles
    this.fieldVersion = 0; // goes up when the place changes, so late tiles can be ignored

    this.centreX = this.centreY = field.size / 2;
    this.zoom = 0.1;
    this.targetZoom = null;
    this.velocityX = this.velocityY = 0; // screen pixels per millisecond, after a flick

    this.renderScale = 1;
    this.slowFrames = 0;
    this.lastMovedAt = 0;

    this.filterGain = [1, 1, 0, 1];
    this.filterColours = [
      [0.15, 0.35, 1],
      [0.15, 0.9, 0.2],
      [0.7, 0.7, 0.7],
      [1, 0.2, 0.1],
    ];
    this.wideFilterSetsBrightness = false; // the third slot gives brightness and detail, the others only colour
    this.stretch = 1;
    this.noiseCut = 0;
    this.showRawPixels = false;

    this.isBlackAndWhite = false; // eases in and out
    this.greyOutside = 0;
    this.colourWindow = { left: 0, top: 0, width: 0, height: 0 }; // stays in colour, in screen pixels

    this.setField({
      field,
      tilePath,
      slots: filters,
      slotBalance: [1, 1, 1, 1],
      referenceNoise: field.bands.f129.sigma,
    });
    this.onDraw = () => {};
    this.startLoop();
  }

  // ---------- set-up ----------

  setUpGraphics() {
    const gl = this.canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
    if (!gl)
      throw new Error(
        'This browser cannot run WebGL 2, which the sky view needs. Try a current Chrome, Safari or Firefox.',
      );
    this.gl = gl;

    const program = gl.createProgram();
    gl.attachShader(program, this.compileShader(gl.VERTEX_SHADER, VERTEX_SHADER));
    gl.attachShader(program, this.compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, 'corner');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    const locations = {};
    this.uniform = name => (locations[name] ??= gl.getUniformLocation(program, name));
    for (let slot = 0; slot < 4; slot++) gl.uniform1i(this.uniform(`filter${slot}`), slot);

    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 2);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    this.emptyTexture = this.createTileTexture(null); // stands in for a filter this place does not have
  }

  compileShader(type, source) {
    const { gl } = this;
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  }

  createTexture(numbers, size) {
    const { gl } = this;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16I, size, size, 0, gl.RED_INTEGER, gl.SHORT, numbers);
    for (const setting of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, setting, gl.NEAREST);
    for (const setting of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, setting, gl.CLAMP_TO_EDGE);
    return texture;
  }

  startLoop() {
    let previousTime = 0;
    const frame = time => {
      this.adjustQuality(time - previousTime, time);
      const elapsed = Math.min(50, time - previousTime || 16);
      this.moveCamera(elapsed);
      this.fadeColour(elapsed);
      previousTime = time;
      for (let i = 0; i < 2 && this.arrivedTiles.length; i++) this.uploadTile(this.arrivedTiles.shift());
      if (this.needsRedraw) {
        this.needsRedraw = false;
        this.draw();
      }
      this.loopFrame = requestAnimationFrame(frame);
    };
    this.loopFrame = requestAnimationFrame(frame);
  }

  /** Stop drawing for good. */
  close() {
    this.stopMoving();
    cancelAnimationFrame(this.loopFrame);
  }

  redraw() {
    this.needsRedraw = true;
  }

  // ---------- places ----------

  /**
   * Switch to another place on the sky.
   * @param slots which filter feeds each of the four shader inputs (null = unused)
   * @param slotBalance brightness correction for each slot
   */
  setField({ field, tilePath, slots, slotBalance, referenceNoise }) {
    this.keepTilesForLater();
    const placeKey = `${tilePath} ${slots}`;
    this.tiles = this.earlierPlaces.get(placeKey) ?? new Map();
    this.earlierPlaces.delete(placeKey);
    this.placeKey = placeKey;
    this.queue = [];
    this.arrivedTiles = [];
    this.fieldVersion++;
    this.stopMoving();
    Object.assign(this, { field, tilePath, slots, slotBalance, referenceNoise });
    this.redraw();
  }

  /** Set the current place's newest tiles aside, and free the rest. */
  keepTilesForLater() {
    const loaded = [...this.tiles.values()].filter(tile => tile.textures).sort((a, b) => b.lastUsedAt - a.lastUsedAt);
    loaded.slice(TILES_KEPT_PER_EARLIER_PLACE).forEach(tile => this.freeTile(tile));
    const kept = loaded.slice(0, TILES_KEPT_PER_EARLIER_PLACE);
    if (kept.length) this.earlierPlaces.set(this.placeKey, new Map(kept.map(tile => [tile.key, tile])));
    if (this.earlierPlaces.size > EARLIER_PLACES_KEPT + 1) {
      const [oldestKey, oldestTiles] = this.earlierPlaces.entries().next().value;
      for (const tile of oldestTiles.values()) this.freeTile(tile);
      this.earlierPlaces.delete(oldestKey);
    }
  }

  /** Show the whole field. */
  showWholeField() {
    const { width, height } = this.canvas.getBoundingClientRect();
    this.centreX = this.centreY = this.field.size / 2;
    this.zoom = (Math.min(width, height) / this.field.size) * 0.96;
    this.redraw();
  }

  // ---------- camera ----------

  get lowestZoom() {
    const { width, height } = this.canvas.getBoundingClientRect();
    return (Math.min(width, height) / this.field.size) * 0.7;
  }

  get highestZoom() {
    return this.showRawPixels ? MAX_ZOOM_RAW_PIXELS : MAX_ZOOM;
  }

  /** Keep the camera inside the field. Call after changing the position or zoom directly. */
  /** The nearest camera position that fills the window with sky. */
  cameraInsideField(x, y, zoom) {
    const { size } = this.field;
    const { clientWidth, clientHeight } = this.canvas;
    const keepInside = (position, halfWindow) => clamp(position, halfWindow, size - halfWindow);
    return [keepInside(x, clientWidth / 2 / zoom), keepInside(y, clientHeight / 2 / zoom), zoom];
  }

  limitCamera() {
    this.zoom = clamp(this.zoom, this.lowestZoom, this.highestZoom);
    this.centreX = clamp(this.centreX, 0, this.field.size);
    this.centreY = clamp(this.centreY, 0, this.field.size);
    this.redraw();
  }

  setCamera(x, y, zoom) {
    this.centreX = x;
    this.centreY = y;
    this.zoom = zoom;
    this.limitCamera();
  }

  stopMoving() {
    cancelAnimationFrame(this.flightFrame);
    this.velocityX = this.velocityY = 0;
    this.targetZoom = null;
  }

  /** Move by a distance given in screen pixels, as when dragging. */
  dragBy(screenX, screenY) {
    this.centreX -= screenX / this.zoom;
    this.centreY += screenY / this.zoom;
    this.limitCamera();
  }

  /** Keep gliding after the finger lifts. */
  glide(velocityX, velocityY) {
    this.velocityX = velocityX;
    this.velocityY = velocityY;
    this.redraw();
  }

  /** Zoom at once, keeping the point under (screenX, screenY) still. */
  zoomAt(screenX, screenY, factor) {
    const before = this.screenToPixel(screenX, screenY);
    this.zoom *= factor;
    this.limitCamera();
    const after = this.screenToPixel(screenX, screenY);
    this.centreX += before[0] - after[0];
    this.centreY += before[1] - after[1];
    this.limitCamera();
  }

  /** Zoom smoothly towards a target around the cursor. */
  easeZoomAt(screenX, screenY, factor) {
    cancelAnimationFrame(this.flightFrame);
    this.velocityX = this.velocityY = 0;
    this.targetZoom = clamp((this.targetZoom ?? this.zoom) * factor, this.lowestZoom, this.highestZoom);
    this.zoomPoint = [screenX, screenY];
    this.redraw();
  }

  moveCamera(elapsed) {
    if (this.targetZoom !== null) {
      const remaining = Math.log(this.targetZoom / this.zoom);
      const arrived = Math.abs(remaining) < 0.0008;
      const step = arrived ? remaining : remaining * (1 - Math.exp(-elapsed / 85));
      this.zoomAt(...this.zoomPoint, Math.exp(step));
      if (arrived) this.targetZoom = null;
    }
    if (this.velocityX || this.velocityY) {
      this.centreX -= (this.velocityX * elapsed) / this.zoom;
      this.centreY += (this.velocityY * elapsed) / this.zoom;
      const slowDown = Math.exp(-elapsed / 340);
      this.velocityX *= slowDown;
      this.velocityY *= slowDown;
      if (Math.hypot(this.velocityX, this.velocityY) < 0.012) this.velocityX = this.velocityY = 0;
      this.limitCamera();
    }
  }

  /** Fly to a position. Long flights pull back a little on the way, so you see where you are going. */
  /** Glide to a new view. `keepsWindowFull` never shows past the edge of the picture on the way. */
  flyTo(x, y, zoom, duration = 1100, { keepsWindowFull = false } = {}) {
    this.stopMoving();
    if (prefersReducedMotion()) return this.setCamera(x, y, zoom);

    const start = { x: this.centreX, y: this.centreY, zoom: this.zoom };
    const startTime = performance.now();
    const distanceOnScreen = Math.hypot(x - start.x, y - start.y) * start.zoom;
    const pullBack = keepsWindowFull ? 0 : 0.35 * Math.min(1, distanceOnScreen / 900);
    const step = time => {
      const progress = Math.min(1, (time - startTime) / duration);
      const eased = progress * progress * (3 - 2 * progress);
      const camera = [
        start.x + (x - start.x) * eased,
        start.y + (y - start.y) * eased,
        start.zoom * Math.pow(zoom / start.zoom, eased) * (1 - pullBack * Math.sin(Math.PI * progress)),
      ];
      this.setCamera(...(keepsWindowFull ? this.cameraInsideField(...camera) : camera));
      if (progress < 1) this.flightFrame = requestAnimationFrame(step);
    };
    this.flightFrame = requestAnimationFrame(step);
  }

  pixelToScreen(x, y) {
    const { clientWidth, clientHeight } = this.canvas;
    return [
      (x + 0.5 - this.centreX) * this.zoom + clientWidth / 2,
      -(y + 0.5 - this.centreY) * this.zoom + clientHeight / 2,
    ];
  }

  screenToPixel(screenX, screenY) {
    const { clientWidth, clientHeight } = this.canvas;
    return [
      (screenX - clientWidth / 2) / this.zoom + this.centreX - 0.5,
      -(screenY - clientHeight / 2) / this.zoom + this.centreY - 0.5,
    ];
  }

  /**
   * Draw fewer pixels while moving if the computer cannot keep up, and return to full sharpness at rest.
   * Zooming blurs detail anyway, so less is always spent on it.
   */
  adjustQuality(elapsed, time) {
    if (this.needsRedraw) {
      this.lastMovedAt = time;
      const frameWasSlow = elapsed > 24 && elapsed < 100;
      this.slowFrames = frameWasSlow ? Math.min(30, this.slowFrames + 1) : Math.max(0, this.slowFrames - 0.25);
      if (this.slowFrames > 8) this.renderScale = 0.65;
      else if (this.targetZoom !== null) this.renderScale = 0.8;
    } else if (this.renderScale < 1 && time - this.lastMovedAt > 160) {
      this.renderScale = 1;
      this.slowFrames = 5;
      this.redraw();
    }
  }

  /** Black and white everywhere except the colour window, or colour everywhere. */
  setBlackAndWhite(isBlackAndWhite) {
    if (isBlackAndWhite === this.isBlackAndWhite) return;
    this.isBlackAndWhite = isBlackAndWhite;
    this.redraw();
  }

  fadeColour(elapsed) {
    const goal = this.isBlackAndWhite ? 1 : 0;
    if (this.greyOutside === goal) return;
    const remaining = goal - this.greyOutside;
    this.greyOutside = Math.abs(remaining) < 0.01 ? goal : goal - remaining * Math.exp(-elapsed / COLOUR_FADE_MS);
    this.redraw();
  }

  // ---------- tiles ----------

  static tileKey(level, column, row) {
    return `${level}_${column}_${row}`;
  }

  /** Get a tile, asking for it if needed. Tiles wanted `later` wait behind the ones on screen. */
  requestTile(level, column, row, later = false) {
    const key = SkyViewer.tileKey(level, column, row);
    const known = this.tiles.get(key);
    if (known) {
      known.lastUsedAt = performance.now();
      return known;
    }
    const tile = { key, level, column, row, lastUsedAt: performance.now(), textures: null, data: null };
    this.tiles.set(key, tile);
    if (later) this.queue.unshift(tile);
    else this.queue.push(tile);
    this.loadQueuedTiles();
    return tile;
  }

  /** Leave the connection to the view on screen while the sky is covered. */
  setHidden(isHidden) {
    this.isHidden = isHidden;
    this.loadQueuedTiles();
    this.redraw();
  }

  loadQueuedTiles() {
    while (!this.isHidden && this.activeRequests < MAX_REQUESTS && this.queue.length) {
      const tile = this.queue.pop(); // newest first: that is where the person is looking
      if (!this.tiles.has(tile.key)) continue;
      const version = this.fieldVersion;
      const urls = this.slots
        .filter(Boolean)
        .map(filter => new URL(`${this.tilePath}${filter}_${tile.key}.bin`, location.href).href);
      this.activeRequests++;
      loadTiles(urls)
        .then(data => this.arrivedTiles.push({ tile, data, version }))
        .catch(error => {
          console.error(error);
          if (version === this.fieldVersion) this.tiles.delete(tile.key);
        })
        .finally(() => {
          this.activeRequests--;
          this.dropOldTiles();
          this.loadQueuedTiles();
        });
    }
  }

  uploadTile({ tile, data, version }) {
    const movedElsewhere = version !== this.fieldVersion || !this.tiles.has(tile.key);
    if (movedElsewhere) return;
    let next = 0;
    tile.data = this.slots.map(filter => (filter ? data[next++] : null));
    tile.textures = tile.data.map(numbers => (numbers ? this.createTileTexture(numbers) : this.emptyTexture));
    this.joinNeighbours(tile);
    tile.shownSince = performance.now();
    this.redraw();
  }

  /** A tile's pixels with an empty border around them. Without pixels, an empty tile. */
  createTileTexture(numbers) {
    const { gl } = this;
    const size = this.field.tile;
    const sizeWithBorder = size + 2 * TILE_BORDER;
    const texture = this.createTexture(new Int16Array(sizeWithBorder ** 2).fill(NO_DATA), sizeWithBorder);
    if (numbers)
      gl.texSubImage2D(gl.TEXTURE_2D, 0, TILE_BORDER, TILE_BORDER, size, size, gl.RED_INTEGER, gl.SHORT, numbers);
    return texture;
  }

  /** Fill the borders between a new tile and the loaded tiles around it, both ways. */
  joinNeighbours(tile) {
    for (const across of [-1, 0, 1]) {
      for (const up of [-1, 0, 1]) {
        const neighbour = this.tiles.get(SkyViewer.tileKey(tile.level, tile.column + across, tile.row + up));
        if (neighbour === tile || !neighbour?.textures) continue;
        this.copyIntoBorder(tile, neighbour, across, up);
        this.copyIntoBorder(neighbour, tile, -across, -up);
      }
    }
  }

  /** Copy the edge of one tile into the border of the tile `across` columns and `up` rows from it. */
  copyIntoBorder(from, to, across, up) {
    const { gl } = this;
    const size = this.field.tile;
    // Where to read in the tile, where to write in the texture, and how many pixels.
    const span = {
      1: [size - TILE_BORDER, 0, TILE_BORDER],
      0: [0, TILE_BORDER, size],
      [-1]: [0, size + TILE_BORDER, TILE_BORDER],
    };
    const [fromX, toX, width] = span[across];
    const [fromY, toY, height] = span[up];
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, size);
    gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, fromX);
    gl.pixelStorei(gl.UNPACK_SKIP_ROWS, fromY);
    from.data.forEach((numbers, slot) => {
      if (!numbers || to.textures[slot] === this.emptyTexture) return; // the empty tile is shared: never write to it
      gl.bindTexture(gl.TEXTURE_2D, to.textures[slot]);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, toX, toY, width, height, gl.RED_INTEGER, gl.SHORT, numbers);
    });
    for (const setting of [gl.UNPACK_ROW_LENGTH, gl.UNPACK_SKIP_PIXELS, gl.UNPACK_SKIP_ROWS])
      gl.pixelStorei(setting, 0);
  }

  freeTile(tile) {
    tile.textures?.forEach(texture => texture !== this.emptyTexture && this.gl.deleteTexture(texture));
  }

  dropOldTiles() {
    if (this.tiles.size < MAX_TILES_KEPT) return;
    const recently = performance.now() - 1500;
    const oldest = [...this.tiles.values()]
      .filter(tile => tile.textures && tile.level < this.field.levels - 2 && tile.lastUsedAt < recently)
      .sort((a, b) => a.lastUsedAt - b.lastUsedAt)
      .slice(0, 25);
    for (const tile of oldest) {
      this.freeTile(tile);
      this.tiles.delete(tile.key);
    }
  }

  /** Measured brightness (MJy/sr) of a full-resolution pixel in each slot, or null if it is not loaded. */
  brightnessAt(x, y) {
    x = Math.round(x);
    y = Math.round(y);
    const { size, tile: tileSize, bands } = this.field;
    if (x < 0 || y < 0 || x >= size || y >= size) return null;
    const tile = this.tiles.get(SkyViewer.tileKey(0, Math.floor(x / tileSize), Math.floor(y / tileSize)));
    if (!tile?.data) return null;
    return tile.data.map((numbers, slot) => {
      if (!numbers) return null;
      const value = decodeBrightness(numbers[(y % tileSize) * tileSize + (x % tileSize)]);
      return value === null ? null : value * bands[this.slots[slot]].sigma;
    });
  }

  // ---------- drawing ----------

  /** True while the wide filter gives the brightness and at least one other filter gives the colour. */
  get splitsBrightnessFromColour() {
    const [first, second, , fourth] = this.filterGain;
    return this.wideFilterSetsBrightness && first + second + fourth > 0;
  }

  /** The colour of each filter in the mix. A filter that sets the brightness adds no colour of its own. */
  get coloursInUse() {
    return this.splitsBrightnessFromColour ? this.filterColours.with(2, [0, 0, 0]) : this.filterColours;
  }

  /** How bright the colour mix makes light that is equally strong in every filter. */
  get colourMixBrightness() {
    return this.coloursInUse.reduce((sum, [r, g, b], slot) => sum + (this.filterGain[slot] * (r + g + b)) / 3, 0);
  }

  /** Columns and rows of the tiles on screen at one level, plus `margin` tiles around them. */
  tilesInView(level, margin = 0) {
    const { size, tile: tileSize } = this.field;
    const { clientWidth, clientHeight } = this.canvas;
    const [left, top] = this.screenToPixel(0, 0);
    const [right, bottom] = this.screenToPixel(clientWidth, clientHeight);
    const span = tileSize * 2 ** level;
    const count = Math.ceil(Math.floor(size / 2 ** level) / tileSize);
    const found = [];
    for (let row = Math.max(0, Math.floor(bottom / span) - margin); row < count && (row - margin) * span < top; row++) {
      for (
        let column = Math.max(0, Math.floor(left / span) - margin);
        column < count && (column - margin) * span < right;
        column++
      ) {
        found.push([column, row]);
      }
    }
    return found;
  }

  draw() {
    const { gl, canvas } = this;
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth) return;
    const pixelRatio = Math.min(2, devicePixelRatio || 1) * this.renderScale;
    const width = Math.round(clientWidth * pixelRatio);
    const height = Math.round(clientHeight * pixelRatio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const { tile: tileSize, levels, bands } = this.field;
    const noise = this.slots.map((filter, slot) =>
      filter ? (bands[filter].sigma / this.referenceNoise) * this.slotBalance[slot] : 0,
    );
    gl.uniform4fv(this.uniform('noise'), noise);
    gl.uniform4fv(this.uniform('gain'), this.filterGain);
    gl.uniform3fv(this.uniform('filterColour'), this.coloursInUse.flat());
    gl.uniform1f(this.uniform('brightnessShare'), this.splitsBrightnessFromColour ? this.filterGain[2] : 0);
    gl.uniform1f(this.uniform('brightnessScale'), noise[2] * this.colourMixBrightness);
    gl.uniform1f(this.uniform('stretch'), this.stretch);
    gl.uniform1f(this.uniform('tileSize'), tileSize);
    gl.uniform1f(this.uniform('rawPixels'), this.showRawPixels ? 1 : 0);
    gl.uniform1f(this.uniform('greyOutside'), this.greyOutside);
    const { left, top, width: windowWidth, height: windowHeight } = this.colourWindow;
    gl.uniform4f(
      this.uniform('colourWindow'),
      left * pixelRatio,
      (clientHeight - top - windowHeight) * pixelRatio,
      (left + windowWidth) * pixelRatio,
      (clientHeight - top) * pixelRatio,
    );

    const now = performance.now();
    const coarsest = levels - 1;
    const sharpest = clamp(Math.floor(-Math.log2(this.zoom * pixelRatio) + 0.05), 0, coarsest);
    const sharpestReady = this.tilesInView(sharpest).every(([column, row]) => {
      const tile = this.tiles.get(SkyViewer.tileKey(sharpest, column, row));
      return tile?.textures && now - tile.shownSince > TILE_FADE_MS;
    });

    // When every sharp tile in view is ready, draw only those. Otherwise let coarser ones show
    // through: the coarsest level plus the nearest loaded ones are enough.
    for (let level = sharpestReady ? sharpest : coarsest; level >= sharpest; level--) {
      const isStandIn = level !== sharpest && level !== coarsest;
      if (isStandIn && level > sharpest + 2) continue;
      gl.uniform1f(this.uniform('quickBlur'), level === sharpest ? 0 : 1);
      const noiseLevel = 2 ** (-level / 2); // averaged pixels are less noisy
      gl.uniform1f(this.uniform('noiseLevel'), noiseLevel);
      gl.uniform1f(this.uniform('noiseCut'), this.showRawPixels ? 0 : this.noiseCut * noiseLevel); // raw hides nothing
      gl.uniform1f(this.uniform('detail'), [1, 0.6][level] ?? 0);
      for (const [column, row] of this.tilesInView(level)) {
        if (isStandIn && !this.tiles.has(SkyViewer.tileKey(level, column, row))) continue;
        const tile = this.requestTile(level, column, row);
        if (tile.textures) this.drawTile(tile, level, column, row, now);
      }
    }

    if (sharpestReady && this.queue.length < 4) this.prefetch(sharpest);
    this.onDraw();
  }

  drawTile(tile, level, column, row, now) {
    const { gl } = this;
    const { clientWidth, clientHeight } = this.canvas;
    const span = this.field.tile * 2 ** level;
    const toClip = (x, y) => [
      (((x - this.centreX) * this.zoom) / clientWidth) * 2,
      (((y - this.centreY) * this.zoom) / clientHeight) * 2,
    ];
    gl.uniform4f(
      this.uniform('tileBox'),
      ...toClip(column * span, row * span),
      ...toClip((column + 1) * span, (row + 1) * span),
    );

    const opacity = Math.min(1, (now - tile.shownSince) / TILE_FADE_MS);
    if (opacity < 1) this.redraw();
    gl.uniform1f(this.uniform('opacity'), opacity);

    tile.textures.forEach((texture, slot) => {
      gl.activeTexture(gl.TEXTURE0 + slot);
      gl.bindTexture(gl.TEXTURE_2D, texture);
    });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /** Fetch what is about to come into view. */
  prefetch(level) {
    for (const [column, row] of this.tilesInView(level, 1)) this.requestTile(level, column, row, true);
    const zoomingIn = this.targetZoom > this.zoom;
    if (level > 0 && zoomingIn) {
      for (const [column, row] of this.tilesInView(level - 1).slice(0, 40))
        this.requestTile(level - 1, column, row, true);
    }
  }
}
