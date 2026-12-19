jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('@react-native-community/netinfo', () => ({
  __esModule: true,
  default: { fetch: jest.fn(), addEventListener: jest.fn() },
}));

import { backoffDelay, buildVisitForm, syncBatch } from '@/helper/syncService';
import reducer, { addVisit, hydrate, markFailed, markSynced } from '@/redux/reducers/visits';
import { Visit } from '@/models/Visit';
import { loadVisits, saveVisits } from '@/utils/visitStorage';

const mk = (id: string, over: Partial<Visit> = {}): Visit => ({
  id, shopName: `Shop ${id}`, outcome: 'Sale', note: '', createdAt: Date.now(),
  syncStatus: 'pending', attempts: 0, ...over,
});
const empty = { items: [], hydrated: false, syncing: false };

describe('syncBatch', () => {
  it('reports synced and failed ids separately and keeps going after a failure', async () => {
    const send = jest.fn(async (v: Visit) => { if (v.id === 'b') throw new Error('offline'); });
    const res = await syncBatch([mk('a'), mk('b'), mk('c')], send);
    expect(res).toEqual({ synced: ['a', 'c'], failed: ['b'] });
    expect(send).toHaveBeenCalledTimes(3);
  });
  it('fails everything when the network is down', async () => {
    const res = await syncBatch([mk('a'), mk('b')], async () => { throw new Error('net'); });
    expect(res.synced).toEqual([]);
    expect(res.failed).toEqual(['a', 'b']);
  });
  it('does nothing for an empty list', async () => {
    expect(await syncBatch([], jest.fn())).toEqual({ synced: [], failed: [] });
  });
});

describe('backoffDelay', () => {
  it('doubles each attempt and caps at 30s', () => {
    expect([1, 2, 3, 4].map(backoffDelay)).toEqual([2000, 4000, 8000, 16000]);
    expect(backoffDelay(5)).toBe(30000);
    expect(backoffDelay(50)).toBe(30000);
  });
  it('never goes below the base delay', () => {
    expect(backoffDelay(0)).toBe(2000);
  });
});

describe('visits reducer', () => {
  it('adds newest visit first as pending', () => {
    let s = reducer(empty, addVisit(mk('a')));
    s = reducer(s, addVisit(mk('b')));
    expect(s.items.map(v => v.id)).toEqual(['b', 'a']);
    expect(s.items[0].syncStatus).toBe('pending');
  });
  it('markFailed increments attempts, markSynced clears the failure', () => {
    let s = reducer(empty, addVisit(mk('a')));
    s = reducer(s, markFailed('a'));
    s = reducer(s, markFailed('a'));
    expect(s.items[0]).toMatchObject({ syncStatus: 'failed', attempts: 2 });
    s = reducer(s, markSynced('a'));
    expect(s.items[0].syncStatus).toBe('synced');
  });
  it('hydrate merges saved visits without duplicating', () => {
    let s = reducer(empty, addVisit(mk('a')));
    s = reducer(s, hydrate([mk('a'), mk('z')]));
    expect(s.items.map(v => v.id).sort()).toEqual(['a', 'z']);
    expect(s.hydrated).toBe(true);
  });
});

describe('visit storage (survives restart)', () => {
  it('round-trips visits including photo uri', async () => {
    const list = [mk('a', { photoUri: 'file:///x.jpg' }), mk('b', { syncStatus: 'failed', attempts: 3 })];
    await saveVisits(list);
    expect(await loadVisits()).toEqual(list);
  });
  it('returns [] when nothing is saved', async () => {
    await saveVisits([]);
    expect(await loadVisits()).toEqual([]);
  });
});

describe('buildVisitForm', () => {
  const parts = (v: Visit) => {
    const seen: [string, any][] = [];
    const Real = global.FormData;
    (global as any).FormData = class { append(k: string, val: any) { seen.push([k, val]); } };
    try { buildVisitForm(v); } finally { (global as any).FormData = Real; }
    return seen;
  };
  it('sends the visit fields and the id', () => {
    const p = Object.fromEntries(parts(mk('a', { note: 'hi' })));
    expect(p).toMatchObject({ id: 'a', shopName: 'Shop a', outcome: 'Sale', note: 'hi' });
    expect(p.photo).toBeUndefined();
  });
  it('attaches the photo file when the visit has one', () => {
    const p = Object.fromEntries(parts(mk('a', { photoUri: 'file:///x.jpg' })));
    expect(p.photo).toEqual({ uri: 'file:///x.jpg', name: 'a.jpg', type: 'image/jpeg' });
  });
});
