import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Visit } from '@/models/Visit';

export interface VisitsState {
  items: Visit[];
  hydrated: boolean;
  syncing: boolean;
}

const initialState: VisitsState = { items: [], hydrated: false, syncing: false };

const visitsSlice = createSlice({
  name: 'visits',
  initialState,
  reducers: {
    hydrate: (state, action: PayloadAction<Visit[]>) => {
      // Anything saved before hydration finished (unlikely) is kept.
      const ids = new Set(state.items.map(v => v.id));
      state.items = [...state.items, ...action.payload.filter(v => !ids.has(v.id))];
      state.hydrated = true;
    },
    addVisit: (state, action: PayloadAction<Visit>) => {
      state.items.unshift(action.payload);
    },
    markSynced: (state, action: PayloadAction<string>) => {
      const v = state.items.find(i => i.id === action.payload);
      if (v) v.syncStatus = 'synced';
    },
    markFailed: (state, action: PayloadAction<string>) => {
      const v = state.items.find(i => i.id === action.payload);
      if (v) {
        v.syncStatus = 'failed';
        v.attempts += 1;
      }
    },
    setSyncing: (state, action: PayloadAction<boolean>) => {
      state.syncing = action.payload;
    },
  },
});

export const { hydrate, addVisit, markSynced, markFailed, setSyncing } = visitsSlice.actions;
export default visitsSlice.reducer;
