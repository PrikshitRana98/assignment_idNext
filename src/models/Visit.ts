export type VisitOutcome = 'Sale' | 'No sale' | 'Follow-up' | 'Closed';
export type SyncStatus = 'pending' | 'synced' | 'failed';

export const OUTCOMES: VisitOutcome[] = ['Sale', 'No sale', 'Follow-up', 'Closed'];

export interface Visit {
  /** Generated on the device. Doubles as the idempotency key when syncing. */
  id: string;
  shopName: string;
  outcome: VisitOutcome;
  note: string;
  createdAt: number;
  syncStatus: SyncStatus;
  attempts: number;
  /** Local file:// path of the shop-front photo (copied to the app's document dir). */
  photoUri?: string;
}
