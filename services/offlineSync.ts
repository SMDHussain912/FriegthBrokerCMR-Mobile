import AsyncStorage from "@react-native-async-storage/async-storage";

const OFFLINE_QUEUE_KEY = "freightbroker_offline_queue_v1";

export interface OfflineMutation {
  id: string;
  idempotencyKey: string;
  method: "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  body?: unknown;
  createdAt: string;
  attempts: number;
  status: "pending" | "conflict";
  lastError?: string;
}

async function readQueue(): Promise<OfflineMutation[]> {
  try {
    const raw = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeQueue(items: OfflineMutation[]): Promise<void> {
  await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(items));
}

export async function listQueuedMutations(): Promise<OfflineMutation[]> {
  return readQueue();
}

export async function enqueueMutation(params: {
  method: "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  body?: unknown;
  idempotencyKey?: string;
}): Promise<OfflineMutation> {
  const queue = await readQueue();
  const idempotencyKey =
    params.idempotencyKey || `mob-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  const existing = queue.find((item) => item.idempotencyKey === idempotencyKey);
  if (existing) return existing;

  const entry: OfflineMutation = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    idempotencyKey,
    method: params.method,
    path: params.path,
    body: params.body,
    createdAt: new Date().toISOString(),
    attempts: 0,
    status: "pending",
  };

  queue.push(entry);
  await writeQueue(queue);
  return entry;
}

export async function clearOfflineQueue(): Promise<void> {
  await AsyncStorage.removeItem(OFFLINE_QUEUE_KEY);
}

export async function flushOfflineQueue(
  executor: (item: OfflineMutation) => Promise<void>
): Promise<{ synced: number; conflicts: number; remaining: number }> {
  const queue = await readQueue();
  const nextQueue: OfflineMutation[] = [];
  let synced = 0;
  let conflicts = 0;

  for (const item of queue) {
    if (item.status === "conflict") {
      conflicts += 1;
      nextQueue.push(item);
      continue;
    }

    try {
      await executor(item);
      synced += 1;
    } catch (error: any) {
      const status = Number(error?.status || 0);
      const isConflictOrClient = status >= 400 && status < 500 && status !== 408 && status !== 429;
      if (isConflictOrClient) {
        conflicts += 1;
        nextQueue.push({
          ...item,
          attempts: item.attempts + 1,
          status: "conflict",
          lastError: error?.message || `Client conflict (${status})`,
        });
      } else {
        nextQueue.push({
          ...item,
          attempts: item.attempts + 1,
          lastError: error?.message || "Transient network failure",
        });
      }
    }
  }

  await writeQueue(nextQueue);
  return { synced, conflicts, remaining: nextQueue.length };
}
