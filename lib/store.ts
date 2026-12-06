import { mkdir, readFile, rename, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { BlobNotFoundError, get as getBlob, put as putBlob } from "@vercel/blob";
import seedData from "@/data/seed.json";
import {
  CATEGORY_META,
  type CatalogItem,
  type Category,
  type ItemInput,
  type ItemStatus,
  type StoreData,
} from "./types";

const STORE_PATH = path.join(process.cwd(), "data", "store.json");
const BLOB_PATH = "nexus-ps4/store.json";
let writeQueue: Promise<void> = Promise.resolve();

const globalMemory = globalThis as typeof globalThis & { __nexusMemoryStore?: StoreData };

function blobEnabled() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function normalizeStore(parsed: StoreData): StoreData {
  return {
    items: Array.isArray(parsed.items) ? parsed.items : [],
    settings: {
      discoveryEnabled: parsed.settings?.discoveryEnabled ?? true,
      discoveryIntervalHours: parsed.settings?.discoveryIntervalHours ?? 6,
      lastDiscoveryAt: parsed.settings?.lastDiscoveryAt ?? null,
    },
    discoveryRuns: Array.isArray(parsed.discoveryRuns) ? parsed.discoveryRuns : [],
  };
}

function cloneSeed(): StoreData {
  return normalizeStore(structuredClone(seedData) as StoreData);
}

async function readBlobStore(): Promise<StoreData | null> {
  try {
    const result = await getBlob(BLOB_PATH, { access: "private", useCache: false });
    if (!result?.stream) return null;
    const raw = await new Response(result.stream).text();
    return normalizeStore(JSON.parse(raw) as StoreData);
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null;
    throw error;
  }
}

async function writeBlobStore(data: StoreData) {
  await putBlob(BLOB_PATH, JSON.stringify(data, null, 2), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

async function ensureStore(): Promise<StoreData> {
  if (blobEnabled()) {
    const stored = await readBlobStore();
    if (stored) return stored;
    const seed = cloneSeed();
    await writeBlobStore(seed);
    return seed;
  }

  if (process.env.VERCEL && globalMemory.__nexusMemoryStore) {
    return structuredClone(globalMemory.__nexusMemoryStore);
  }

  try {
    const raw = await readFile(STORE_PATH, "utf8");
    return normalizeStore(JSON.parse(raw) as StoreData);
  } catch {
    const seed = cloneSeed();
    if (process.env.VERCEL) {
      globalMemory.__nexusMemoryStore = structuredClone(seed);
      return seed;
    }
    await mkdir(path.dirname(STORE_PATH), { recursive: true });
    await writeFile(STORE_PATH, JSON.stringify(seed, null, 2));
    return seed;
  }
}

async function persist(data: StoreData) {
  if (blobEnabled()) {
    await writeBlobStore(data);
    return;
  }

  if (process.env.VERCEL) {
    globalMemory.__nexusMemoryStore = structuredClone(data);
    return;
  }

  const operation = writeQueue.then(async () => {
    await mkdir(path.dirname(STORE_PATH), { recursive: true });
    const tempPath = `${STORE_PATH}.${randomUUID()}.tmp`;
    await writeFile(tempPath, JSON.stringify(data, null, 2));
    await rename(tempPath, STORE_PATH);
  });
  writeQueue = operation.catch(() => undefined);
  return operation;
}

function clean(value: unknown, max = 500): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function safeUrl(value: unknown): string {
  const url = clean(value, 2000);
  if (!url) return "";
  if (url.startsWith("/") || /^https?:\/\//i.test(url)) return url;
  return "";
}

function normalizeTags(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((tag): tag is string => typeof tag === "string").map((tag) => tag.trim()).filter(Boolean).slice(0, 8);
  }
  return clean(value, 500)
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 8);
}

function normalizeInput(input: Partial<ItemInput>) {
  const category: Category = input.category && input.category in CATEGORY_META ? input.category : "games";
  const status: ItemStatus = ["published", "pending", "draft", "rejected"].includes(input.status ?? "")
    ? (input.status as ItemStatus)
    : "draft";
  return {
    title: clean(input.title, 140),
    subtitle: clean(input.subtitle, 180),
    category,
    description: clean(input.description, 4000),
    version: clean(input.version, 60) || "1.0",
    size: clean(input.size, 60) || "—",
    platform: clean(input.platform, 60) || "PS4",
    coverImage: safeUrl(input.coverImage) || CATEGORY_META[category].cover,
    downloadUrl: safeUrl(input.downloadUrl),
    sourceUrl: safeUrl(input.sourceUrl),
    featured: Boolean(input.featured),
    status,
    tags: normalizeTags(input.tags),
  };
}

export async function getStore(): Promise<StoreData> {
  return ensureStore();
}

export async function getPublishedItems(): Promise<CatalogItem[]> {
  const store = await ensureStore();
  return store.items
    .filter((item) => item.status === "published")
    .sort((a, b) => Number(b.featured) - Number(a.featured) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getItemById(id: string): Promise<CatalogItem | null> {
  const store = await ensureStore();
  return store.items.find((item) => item.id === id) ?? null;
}

export async function createItem(input: Partial<ItemInput>, source: "manual" | "github" = "manual"): Promise<CatalogItem> {
  const store = await ensureStore();
  const normalized = normalizeInput(input);
  if (!normalized.title) throw new Error("Informe um título.");
  const now = new Date().toISOString();
  const item: CatalogItem = {
    id: randomUUID(),
    ...normalized,
    downloads: 0,
    source,
    createdAt: now,
    updatedAt: now,
  };
  store.items.unshift(item);
  await persist(store);
  return item;
}

export async function updateItem(id: string, input: Partial<ItemInput>): Promise<CatalogItem | null> {
  const store = await ensureStore();
  const index = store.items.findIndex((item) => item.id === id);
  if (index < 0) return null;
  const current = store.items[index];
  const normalized = normalizeInput({ ...current, ...input });
  if (!normalized.title) throw new Error("Informe um título.");
  store.items[index] = { ...current, ...normalized, updatedAt: new Date().toISOString() };
  await persist(store);
  return store.items[index];
}

export async function patchItemStatus(id: string, status: ItemStatus): Promise<CatalogItem | null> {
  return updateItem(id, { status });
}

export async function deleteItem(id: string): Promise<boolean> {
  const store = await ensureStore();
  const next = store.items.filter((item) => item.id !== id);
  if (next.length === store.items.length) return false;
  store.items = next;
  await persist(store);
  return true;
}

export async function incrementDownloads(id: string): Promise<void> {
  const store = await ensureStore();
  const item = store.items.find((entry) => entry.id === id);
  if (!item) return;
  item.downloads += 1;
  await persist(store);
}

export async function updateDiscoverySettings(input: { discoveryEnabled?: boolean; discoveryIntervalHours?: number }) {
  const store = await ensureStore();
  if (typeof input.discoveryEnabled === "boolean") store.settings.discoveryEnabled = input.discoveryEnabled;
  if (typeof input.discoveryIntervalHours === "number") {
    store.settings.discoveryIntervalHours = Math.min(72, Math.max(1, Math.round(input.discoveryIntervalHours)));
  }
  await persist(store);
  return store.settings;
}

export async function recordDiscoveryRun(run: StoreData["discoveryRuns"][number]) {
  const store = await ensureStore();
  store.discoveryRuns.unshift(run);
  store.discoveryRuns = store.discoveryRuns.slice(0, 20);
  store.settings.lastDiscoveryAt = run.finishedAt;
  await persist(store);
}
