import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import postmanCollection from "postman-collection";

const { Collection } = postmanCollection;
type PostmanCollectionInstance = InstanceType<typeof Collection>;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const API_KEY = process.env.POSTMAN_API_KEY;
const WORKSPACE_ID = process.env.POSTMAN_WORKSPACE_ID;
const BASE_URL = "https://api.postman.com";

if (!API_KEY) {
  throw new Error("Missing POSTMAN_API_KEY in root .env");
}

type QueryParams = Record<string, string | number | boolean | undefined>;

export interface PostmanCollectionSummary {
  id: string;
  uid: string;
  name: string;
  owner: string;
  createdAt?: string;
  updatedAt?: string;
  isPublic?: boolean;
}

interface CollectionsListResponse {
  collections?: PostmanCollectionSummary[];
}

interface SingleCollectionResponse {
  collection: Record<string, unknown>;
}

async function postmanFetch<T>(pathName: string, params: QueryParams = {}): Promise<T> {
  const url = new URL(pathName, BASE_URL);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  const res = await fetch(url, {
    headers: {
      "x-api-key": API_KEY!,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Postman API ${res.status} on ${pathName}: ${body}`);
  }

  return (await res.json()) as T;
}

export async function getAllCollections(
  workspaceId?: string
): Promise<PostmanCollectionSummary[]> {
  const all: PostmanCollectionSummary[] = [];
  const limit = 50;
  let offset = 0;

  while (true) {
    const data = await postmanFetch<CollectionsListResponse>("/collections", {
      workspace: workspaceId,
      limit,
      offset,
    });

    const batch = data.collections ?? [];
    all.push(...batch);

    if (batch.length < limit) break;
    offset += limit;
  }

  return all;
}

export async function fetchRawCollection(
  uid: string
): Promise<Record<string, unknown>> {
  const data = await postmanFetch<SingleCollectionResponse>(`/collections/${uid}`);
  return data.collection;
}

export async function fetchSdkCollection(uid: string): Promise<PostmanCollectionInstance> {
  const rawCollection = await fetchRawCollection(uid);
  return new Collection(rawCollection as never);
}

function slugifyFileName(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "collection"
  );
}

export async function saveCollectionJson(
  meta: PostmanCollectionSummary,
  outDir = path.resolve(__dirname, "exports")
): Promise<string> {
  const rawCollection = await fetchRawCollection(meta.uid);
  await fs.mkdir(outDir, { recursive: true });

  const fileName = `${slugifyFileName(meta.name)}-${meta.id}.json`;
  const filePath = path.join(outDir, fileName);

  await fs.writeFile(filePath, JSON.stringify(rawCollection, null, 2), "utf8");
  return filePath;
}

// CLI entry: export all collections in the workspace
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  (async () => {
    const collections = await getAllCollections(WORKSPACE_ID);
    console.log(`Found ${collections.length} collection(s).`);

    for (const meta of collections) {
      const savedPath = await saveCollectionJson(meta);
      console.log(`Saved "${meta.name}" -> ${savedPath}`);
    }
  })().catch((err: unknown) => {
    console.error(err);
    process.exit(1);
  });
}