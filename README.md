# Works without signal

A small offline-first React Native app for a field agent who visits small shops all day, where the network comes and goes. Log a visit, see today's visits, and trust that nothing is lost when the network drops.

**Demo video:** [docs/demo.mp4](docs/demo.mp4) — validation, logging two visits, sync status, and the visits still being there after an app restart.

## What it does

- **Two screens**
  - *Today's visits* — list of visits logged today, with an offline banner, a "N visits waiting to sync" counter and pull-to-refresh.
  - *Log a visit* — shop name (required), outcome (Sale / No sale / Follow-up / Closed), a note, and an optional shop-front photo (camera or gallery).
- **Saved on the phone** — every visit is written to local storage first (AsyncStorage) and loaded again on launch, so visits survive an app restart. Saving never waits for the network.
- **Sync status on every visit** — Pending, Synced, or Failed (tap to retry). Visits sync to a fake endpoint (`jsonplaceholder.typicode.com/posts`) as multipart form data, with the shop-front photo attached as a file. The fake endpoint accepts the upload but does not store it.
- **Retry when it fails** — failed visits retry with exponential backoff (2s, 4s, 8s … capped at 30s). Each request has an 8s timeout, so a weak connection counts as a failure and is retried.
- **Sync triggers** — right after saving, when the network comes back (NetInfo), when the app returns to the foreground, and on pull-to-refresh. Only one sync runs at a time.

## How offline works

1. *Save* — the visit is created with a device-generated `id` and `syncStatus: 'pending'`, added to the Redux store, and persisted to AsyncStorage.
2. *Sync* — `syncNow()` sends every pending/failed visit. Success marks it `synced`; failure marks it `failed`, increments `attempts` and schedules a retry.
3. *Recover* — if the device is offline, sync is skipped and resumes automatically when NetInfo reports a connection.

The `id` is sent with each request so a real server can de-duplicate retries (the fake endpoint does not).

## Project structure

```
src/
├── components/   # ButtonComp, TextComp, TextInputComp, HeaderComp, WrapperContainer
├── config/       # Sync endpoint and failure-simulation switch (urls.ts)
├── helper/       # syncService.ts — sync, retry/backoff, NetInfo + AppState triggers
├── models/       # Visit type
├── navigation/   # Routes.tsx — TodayVisits and LogVisit stack
├── redux/        # store + visits slice
├── screens/      # TodayVisits, LogVisit
├── styles/       # colors, fonts, scaling
└── utils/        # visitStorage (AsyncStorage), photo (camera / gallery)
__tests__/        # unit tests for sync, backoff, reducer and storage
docs/demo.mp4     # working demo video
```

## Tech stack

React Native 0.83 · Expo 55 · TypeScript · Redux Toolkit · React Navigation (native stack) · AsyncStorage · NetInfo · Axios · expo-image-picker · expo-file-system · Jest (jest-expo)

## Run it

```bash
npm install
npx expo run:ios      # or: npx expo run:android
```

A development build is needed (native modules), so Expo Go will not work.

## Tests

```bash
npm test
```

Covers the sync batch (success/failure mix, total failure, empty list), backoff timing and cap, the visits reducer, and the storage round-trip that makes visits survive a restart.

## Try the offline behaviour

1. Turn the network off (airplane mode on a device, or turn off Wi-Fi on the simulator's Mac).
2. Log two or three visits — they show **Pending** with the offline banner.
3. Kill and reopen the app — the visits are still there.
4. Turn the network on — they flip to **Synced**.

Screenshot taken with the network off: the offline banner, a visit with a photo still **Pending** ("1 visit waiting to sync"), and an earlier visit already **Synced**.

![Offline: pending visit with photo](docs/offline-screenshot.png)

To see retries, set `SIMULATED_FAILURE_RATE = 0.5` in `src/config/urls.ts`.

## Known limits

- Failed visits are retried on any error, including 4xx responses, and there is no cap on attempts.
- Camera is not available on the iOS simulator; use the gallery option there.
