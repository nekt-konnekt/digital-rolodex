/**
 * For photos with a shadow or uneven light: estimate the paper brightness cell by cell, divide it out,
 * then turn each pixel black or white against its own neighbourhood.
 */
export function binariseUnderShadow(grey: Uint8ClampedArray, w: number, h: number) {
  const k = Math.max(8, Math.floor(Math.min(w, h) / 16));
  const gw = Math.max(1, Math.floor(w / k)), gh = Math.max(1, Math.floor(h / k));
  let bgGrid = new Float32Array(gw * gh);
  const hist = new Uint32Array(256);
  for (let cy = 0; cy < gh; cy++) for (let cx = 0; cx < gw; cx++) {
    hist.fill(0);
    const x1 = cx === gw - 1 ? w : (cx + 1) * k, y1 = cy === gh - 1 ? h : (cy + 1) * k;
    let n = 0;
    for (let y = cy * k; y < y1; y++) for (let x = cx * k; x < x1; x++) { hist[grey[y * w + x]]++; n++; }
    let acc = 0, level = 255;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= n * 0.85) { level = v; break; } }
    bgGrid[cy * gw + cx] = level;
  }
  for (let pass = 0; pass < 2; pass++) {
    const next = new Float32Array(bgGrid.length);
    for (let cy = 0; cy < gh; cy++) for (let cx = 0; cx < gw; cx++) {
      let sum = 0, c = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const x = cx + dx, y = cy + dy;
        if (x >= 0 && y >= 0 && x < gw && y < gh) { sum += bgGrid[y * gw + x]; c++; }
      }
      next[cy * gw + cx] = sum / c;
    }
    bgGrid = next;
  }
  const flat = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const fy = Math.min(gh - 1, Math.max(0, (y + 0.5) / k - 0.5)), y0 = Math.floor(fy), y1 = Math.min(gh - 1, y0 + 1), ty = fy - y0;
    for (let x = 0; x < w; x++) {
      const fx = Math.min(gw - 1, Math.max(0, (x + 0.5) / k - 0.5)), x0 = Math.floor(fx), x1 = Math.min(gw - 1, x0 + 1), tx = fx - x0;
      const top = bgGrid[y0 * gw + x0] * (1 - tx) + bgGrid[y0 * gw + x1] * tx;
      const bottom = bgGrid[y1 * gw + x0] * (1 - tx) + bgGrid[y1 * gw + x1] * tx;
      const paper = Math.max(40, top * (1 - ty) + bottom * ty);
      flat[y * w + x] = Math.min(255, (grey[y * w + x] / paper) * 235);
    }
  }
  // Local mean through an integral image.
  const stride = w + 1, integral = new Float64Array(stride * (h + 1));
  for (let y = 0; y < h; y++) {
    let row = 0;
    for (let x = 0; x < w; x++) { row += flat[y * w + x]; integral[(y + 1) * stride + x + 1] = integral[y * stride + x + 1] + row; }
  }
  const half = Math.max(8, Math.floor(Math.min(w, h) / 16));
  const out = new Uint8ClampedArray(w * h);
  for (let y = 0; y < h; y++) {
    const ya = Math.max(0, y - half), yb = Math.min(h, y + half + 1);
    for (let x = 0; x < w; x++) {
      const xa = Math.max(0, x - half), xb = Math.min(w, x + half + 1);
      const sum = integral[yb * stride + xb] - integral[ya * stride + xb] - integral[yb * stride + xa] + integral[ya * stride + xa];
      const mean = sum / ((xb - xa) * (yb - ya));
      out[y * w + x] = flat[y * w + x] < mean * 0.85 ? 0 : 255;
    }
  }
  return out;
}

