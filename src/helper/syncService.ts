import axios from 'axios';
import NetInfo from '@react-native-community/netinfo';
import { AppState } from 'react-native';
import store from '@/redux/store';
import { hydrate, markFailed, markSynced, setSyncing } from '@/redux/reducers/visits';
import { Visit } from '@/models/Visit';
import { loadVisits, saveVisits } from '@/utils/visitStorage';
import { SIMULATED_FAILURE_RATE, VISITS_SYNC_URL } from '@/config/urls';

const BASE_DELAY_MS = 2000;
const MAX_DELAY_MS = 30000;

export type Sender = (visit: Visit) => Promise<void>;

/** Builds the request body. Multipart so the shop-front photo (if any) is uploaded with the visit. */
export const buildVisitForm = (visit: Visit): FormData => {
  const form = new FormData();
  form.append('id', visit.id); // idempotency key: lets a real server de-duplicate retries
  form.append('shopName', visit.shopName);
  form.append('outcome', visit.outcome);
  form.append('note', visit.note);
  form.append('createdAt', String(visit.createdAt));
  if (visit.photoUri) {
    form.append('photo', { uri: visit.photoUri, name: `${visit.id}.jpg`, type: 'image/jpeg' } as any);
  }
  return form;
};

/** Sends one visit (and its photo) to the fake endpoint. */
export const sendVisit: Sender = async visit => {
  if (Math.random() < SIMULATED_FAILURE_RATE) {
    throw new Error('Simulated server failure');
  }
  await axios.post(VISITS_SYNC_URL, buildVisitForm(visit), {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: visit.photoUri ? 30000 : 8000, // photos need longer on a weak connection
  });
};

export const backoffDelay = (attempts: number) =>
  Math.min(BASE_DELAY_MS * 2 ** Math.max(attempts - 1, 0), MAX_DELAY_MS);

/**
 * Pure-ish core: tries every unsynced visit once, returns ids that synced / failed.
 * Exported separately so it can be unit tested with a fake sender.
 */
export const syncBatch = async (visits: Visit[], send: Sender) => {
  const synced: string[] = [];
  const failed: string[] = [];
  for (const v of visits) {
    try {
      await send(v);
      synced.push(v.id);
    } catch {
      failed.push(v.id);
    }
  }
  return { synced, failed };
};

let running = false;
let retryTimer: ReturnType<typeof setTimeout> | null = null;

const clearRetry = () => {
  if (retryTimer) {
    clearTimeout(retryTimer);
    retryTimer = null;
  }
};

/** Syncs all pending/failed visits. Safe to call from anywhere; overlapping calls are ignored. */
export const syncNow = async (): Promise<void> => {
  if (running) return;
  const unsynced = () => store.getState().visits.items.filter(v => v.syncStatus !== 'synced');
  if (unsynced().length === 0) return;

  running = true;
  clearRetry();
  store.dispatch(setSyncing(true));
  try {
    const net = await NetInfo.fetch();
    if (net.isConnected === false) return; // wait for the NetInfo listener
    const { synced, failed } = await syncBatch(unsynced(), sendVisit);
    synced.forEach(id => store.dispatch(markSynced(id)));
    failed.forEach(id => store.dispatch(markFailed(id)));

    if (failed.length) {
      const maxAttempts = Math.max(
        ...store.getState().visits.items.filter(v => failed.includes(v.id)).map(v => v.attempts),
      );
      retryTimer = setTimeout(syncNow, backoffDelay(maxAttempts));
    }
  } finally {
    running = false;
    store.dispatch(setSyncing(false));
  }
};

let initialised = false;

/** Call once at app start: load saved visits, keep them persisted, and sync on reconnect/foreground. */
export const initVisits = async () => {
  if (initialised) return;
  initialised = true;

  const saved = await loadVisits();
  store.dispatch(hydrate(saved));

  // Persist on every change (only after hydration so we never overwrite saved data with []).
  let last = store.getState().visits.items;
  store.subscribe(() => {
    const { items, hydrated } = store.getState().visits;
    if (hydrated && items !== last) {
      last = items;
      saveVisits(items);
    }
  });

  NetInfo.addEventListener(state => {
    if (state.isConnected && state.isInternetReachable !== false) syncNow();
  });
  AppState.addEventListener('change', s => {
    if (s === 'active') syncNow();
  });

  syncNow();
};
