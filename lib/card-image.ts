import type { Worker } from "tesseract.js";
import { extractCardFields, scoreOcr } from "./card-fields";
import { binariseUnderShadow } from "./shadow";

export type Rotation = 0 | 90 | 180 | 270;

// Large enough to read a card, small enough for phones with little free memory.
const MAX_SIDE = 1600;

/** Frees a canvas's pixel memory without waiting for garbage collection. */
function release(canvas: HTMLCanvasElement) {
  canvas.width = canvas.height = 0;
}

/** Copies a photo or video frame into a small JPEG and returns its object URL. */
export async function shrinkPhoto(source: CanvasImageSource, width: number, height: number) {
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext("2d")?.drawImage(source, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", 0.92));
  release(canvas);
  if (!blob) throw new Error("This phone could not process the photo. Close other apps and try again.");
  return URL.createObjectURL(blob);
}

/** Rotates, resizes, greys and contrast-stretches a photo so the OCR engine can read it. */
export function prepareCard(image: HTMLImageElement, rotation: Rotation, mode: "plain" | "shadow" = "plain") {
  const scale = Math.min(3, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.round(image.naturalWidth * scale);
  const height = Math.round(image.naturalHeight * scale);
  const canvas = document.createElement("canvas");
  const sideways = rotation === 90 || rotation === 270;
  canvas.width = sideways ? height : width;
  canvas.height = sideways ? width : height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("This browser cannot process the photo.");
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate((rotation * Math.PI) / 180);
  context.drawImage(image, -width / 2, -height / 2, width, height);

  // Grey and lightly sharpened. Stretching contrast made busy photo backgrounds worse.
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = pixels, w = canvas.width, h = canvas.height;
  const grey = new Uint8ClampedArray(w * h);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) grey[p] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  if (mode === "shadow") {
    const flat = binariseUnderShadow(grey, w, h);
    for (let p = 0, o = 0; p < flat.length; p++, o += 4) data[o] = data[o + 1] = data[o + 2] = flat[p];
    context.putImageData(pixels, 0, 0);
    return canvas;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = y * w + x, edge = x === 0 || y === 0 || x === w - 1 || y === h - 1;
    const value = edge ? grey[p] : 5 * grey[p] - grey[p - 1] - grey[p + 1] - grey[p - w] - grey[p + w];
    const o = p * 4;
    data[o] = data[o + 1] = data[o + 2] = value;
  }
  context.putImageData(pixels, 0, 0);
  return canvas;
}


/** Reads the card, trying other orientations when the first pass finds little. */
export async function readCard(worker: Worker, image: HTMLImageElement, only?: Rotation, onTurn?: () => void) {
  const rotations: Rotation[] = only === undefined ? [0, 180, 90, 270] : [only];
  let best = { text: "", rotation: rotations[0], score: -1 };
  // Mode 6 reads the photo as one block of text. The automatic mode is thrown off by hands and backgrounds.
  await worker.setParameters({ tessedit_pageseg_mode: "6" as never });
  for (const rotation of rotations) {
    if (rotation !== rotations[0]) onTurn?.();
    let canvas = prepareCard(image, rotation);
    let { data } = await worker.recognize(canvas).finally(() => release(canvas));
    let text = data.text || "";
    let score = scoreOcr(text, data.confidence);
    // Shadows and uneven light make the plain pass miss contact details. Try again with the light levelled out.
    const first = extractCardFields(text);
    if (!first.email && !first.phoneE164) {
      canvas = prepareCard(image, rotation, "shadow");
      const second = await worker.recognize(canvas).finally(() => release(canvas));
      const text2 = second.data.text || "", score2 = scoreOcr(text2, second.data.confidence);
      if (score2 > score) { text = text2; score = score2; }
    }
    if (score > best.score) best = { text, rotation, score };
    const found = extractCardFields(text);
    if (found.email && found.phoneE164) break;
    if (found.fullName && (found.email || found.phoneE164)) break;
  }
  return best;
}

/** A small upright JPEG of the card, suitable for storing with the contact. */
export async function cardPhotoBlob(url: string, rotation: Rotation) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const scale = Math.min(1, 1100 / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.round(image.naturalWidth * scale), height = Math.round(image.naturalHeight * scale);
  const canvas = document.createElement("canvas");
  const sideways = rotation === 90 || rotation === 270;
  canvas.width = sideways ? height : width;
  canvas.height = sideways ? width : height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate((rotation * Math.PI) / 180);
  context.drawImage(image, -width / 2, -height / 2, width, height);
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", 0.8));
  release(canvas);
  return blob;
}

/** An upright copy of the photo for display, so the preview box matches the turned card. */
export async function turnedPhotoUrl(url: string, rotation: Rotation) {
  if (rotation === 0) return url;
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = document.createElement("canvas");
  const sideways = rotation === 90 || rotation === 270;
  canvas.width = sideways ? image.naturalHeight : image.naturalWidth;
  canvas.height = sideways ? image.naturalWidth : image.naturalHeight;
  const context = canvas.getContext("2d");
  if (!context) return url;
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate((rotation * Math.PI) / 180);
  context.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/jpeg", 0.9));
  release(canvas);
  return blob ? URL.createObjectURL(blob) : url;
}
