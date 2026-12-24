import { useSyncExternalStore } from "react";

/**
 * Photos a player picks for an artist. They stay in this browser's IndexedDB
 * and are never sent anywhere.
 */
type Photos = Readonly<Record<string, string>>;

const DB = "kpop-card-photos";
const STORE = "own";
const MAX_SIDE = 640;

let photos: Photos = {};
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function publish(next: Photos) {
  photos = next;
  for (const listener of listeners) listener();
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function write(change: (store: IDBObjectStore) => void): Promise<void> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      change(tx.objectStore(STORE));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

async function readAll(): Promise<Photos> {
  const db = await openDb();
  try {
    return await new Promise<Photos>((resolve, reject) => {
      const found: Record<string, string> = {};
      const request = db.transaction(STORE).objectStore(STORE).openCursor();
      request.onsuccess = () => {
        const cursor = request.result;
        if (!cursor) return resolve(found);
        if (typeof cursor.key === "string" && typeof cursor.value === "string") found[cursor.key] = cursor.value;
        cursor.continue();
      };
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

/** Without storage (some private windows) the game simply shows no own photos. */
function load(): Promise<void> {
  loading ??= readAll()
    .then((found) => publish({ ...found, ...photos }))
    .catch(() => undefined);
  return loading;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  void load();
  return () => {
    listeners.delete(listener);
  };
}

export const useOwnPhotos = (): Photos => useSyncExternalStore(subscribe, () => photos);

/** Shrinks the picture on the device, so a full binder of photos stays small. */
async function shrink(file: Blob): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("not a picture"));
      image.src = url;
    });
    const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("no canvas");
    // JPEG has no transparency, so see-through pictures get a white backing.
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Rejects when the file is not a picture or this browser cannot keep it. */
export async function saveOwnPhoto(name: string, file: Blob): Promise<void> {
  const picture = await shrink(file);
  await load();
  await write((store) => store.put(picture, name));
  publish({ ...photos, [name]: picture });
  // Asks the browser not to clear the photos when space runs low.
  void navigator.storage?.persist?.().catch(() => undefined);
}

export async function removeOwnPhoto(name: string): Promise<void> {
  await load();
  await write((store) => store.delete(name));
  publish(Object.fromEntries(Object.entries(photos).filter(([key]) => key !== name)));
}

export async function removeAllOwnPhotos(): Promise<void> {
  await load();
  await write((store) => store.clear());
  publish({});
}
