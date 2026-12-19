// Fake sync endpoint (accepts any POST and echoes it back).
export const VISITS_SYNC_URL = "https://jsonplaceholder.typicode.com/posts";
// 0..1 - chance a sync call fails on purpose, to demo retry. Keep 0 for real behaviour.
export const SIMULATED_FAILURE_RATE = 0;
