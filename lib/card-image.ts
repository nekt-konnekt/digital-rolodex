import type { Worker } from "tesseract.js";
import { extractCardFields, scoreOcr } from "./card-fields";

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
export function prepareCard(image: HTMLImageElement, rotation: Rotation) {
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

  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const data = pixels.data;
  const histogram = new Array<number>(256).fill(0);
  for (let i = 0; i < data.length; i += 4) {
    const grey = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    data[i] = grey;
    histogram[grey]++;
  }
  const clip = (data.length / 4) * 0.01;
  let low = 0, high = 255;
  for (let sum = 0; low < 255 && (sum += histogram[low]) <= clip; low++);
  for (let sum = 0; high > 0 && (sum += histogram[high]) <= clip; high--);
  const range = Math.max(1, high - low);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = data[i + 1] = data[i + 2] = ((data[i] - low) * 255) / range;
  }
  context.putImageData(pixels, 0, 0);
  return canvas;
}

/** Reads the card, trying other orientations when the first pass finds little. */
export async function readCard(worker: Worker, image: HTMLImageElement, only?: Rotation, onTurn?: () => void) {
  const rotations: Rotation[] = only === undefined ? [0, 180, 90, 270] : [only];
  let best = { text: "", rotation: rotations[0], score: -1 };
  for (const rotation of rotations) {
    if (rotation !== rotations[0]) onTurn?.();
    const canvas = prepareCard(image, rotation);
    const { data } = await worker.recognize(canvas).finally(() => release(canvas));
    const text = data.text || "";
    const score = scoreOcr(text, data.confidence);
    if (score > best.score) best = { text, rotation, score };
    const found = extractCardFields(text);
    if (found.email && found.phoneE164 && data.confidence >= 70) break;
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
