export interface AuditEntry {
  id: string;
  eventId: string;
  eventType: string;
  domain: string;
  resourceId: string;
  resourceType: string;
  actorId: string;
  actorRole: string;
  actionType: string;
  beforeSnapshot: string | null;
  afterSnapshot: string | null;
  previousHash: string | null;
  entryHash: string;
  occurredAt: string;
  indexedAt: string;
}

export interface AuditSearchParams {
  domain?: string;
  actionType?: string;
  resourceId?: string;
  actorId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  size?: number;
}

export interface AuditStats {
  totalEntries: number;
  byDomain: Record<string, number>;
  byAction: Record<string, number>;
}

export interface AuditVerificationResult {
  valid: boolean;
  totalEntries: number;
  verifiedEntries: number;
  brokenAtEntryId: string | null;
  message: string;
}

export interface AuditExportParams {
  domain?: string;
  actionType?: string;
  resourceId?: string;
  actorId?: string;
  startDate?: string;
  endDate?: string;
}
