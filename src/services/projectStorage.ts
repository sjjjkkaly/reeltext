import type { VideoProject } from '@/types/project';

const DB_NAME = 'reeltext-db';
const DB_VERSION = 1;
const PROJECTS_STORE = 'projects';
const VIDEOS_STORE = 'videos';

interface StoredVideoRecord {
  projectId: string;
  blob: Blob;
  name: string;
  mimeType: string;
  updatedAt: number;
}

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB is not supported in this browser.'));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PROJECTS_STORE)) {
        const projectStore = db.createObjectStore(PROJECTS_STORE, { keyPath: 'id' });
        projectStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(VIDEOS_STORE)) {
        db.createObjectStore(VIDEOS_STORE, { keyPath: 'projectId' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open local IndexedDB database.'));
  });
}

function waitForTransaction(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed.'));
    tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction was aborted.'));
  });
}

export async function saveProject(project: VideoProject, videoBlob?: Blob): Promise<void> {
  const db = await openDatabase();
  const stores = videoBlob ? [PROJECTS_STORE, VIDEOS_STORE] : [PROJECTS_STORE];
  const tx = db.transaction(stores, 'readwrite');

  tx.objectStore(PROJECTS_STORE).put({
    ...project,
    updatedAt: Date.now(),
  });

  if (videoBlob) {
    const videoRecord: StoredVideoRecord = {
      projectId: project.id,
      blob: videoBlob,
      name: project.videoMeta.name,
      mimeType: project.videoMeta.mimeType,
      updatedAt: Date.now(),
    };
    tx.objectStore(VIDEOS_STORE).put(videoRecord);
  }

  await waitForTransaction(tx);
  db.close();
}

export async function listProjects(): Promise<VideoProject[]> {
  const db = await openDatabase();
  const tx = db.transaction(PROJECTS_STORE, 'readonly');
  const store = tx.objectStore(PROJECTS_STORE);

  const items = await new Promise<VideoProject[]>((resolve, reject) => {
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as VideoProject[]) ?? []);
    req.onerror = () => reject(req.error ?? new Error('Failed to list projects.'));
  });

  db.close();
  return items.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getProject(projectId: string): Promise<VideoProject | null> {
  const db = await openDatabase();
  const tx = db.transaction(PROJECTS_STORE, 'readonly');
  const store = tx.objectStore(PROJECTS_STORE);

  const item = await new Promise<VideoProject | undefined>((resolve, reject) => {
    const req = store.get(projectId);
    req.onsuccess = () => resolve(req.result as VideoProject | undefined);
    req.onerror = () => reject(req.error ?? new Error('Failed to load project.'));
  });

  db.close();
  return item ?? null;
}

export async function getProjectVideoBlob(projectId: string): Promise<Blob | null> {
  const db = await openDatabase();
  const tx = db.transaction(VIDEOS_STORE, 'readonly');
  const store = tx.objectStore(VIDEOS_STORE);

  const record = await new Promise<StoredVideoRecord | undefined>((resolve, reject) => {
    const req = store.get(projectId);
    req.onsuccess = () => resolve(req.result as StoredVideoRecord | undefined);
    req.onerror = () => reject(req.error ?? new Error('Failed to load stored video.'));
  });

  db.close();
  return record?.blob ?? null;
}

export async function deleteProject(projectId: string): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction([PROJECTS_STORE, VIDEOS_STORE], 'readwrite');
  tx.objectStore(PROJECTS_STORE).delete(projectId);
  tx.objectStore(VIDEOS_STORE).delete(projectId);
  await waitForTransaction(tx);
  db.close();
}
