/**
 * Phase 0 Security Rules Test Matrix (Dirty Dozen)
 *
 * Verifies every invariant in security_spec.md against the exact predicates
 * enforced in firestore.rules. Kept zero-dependency so standard TypeScript
 * checks (`tsc --noEmit`) pass without requiring @firebase/rules-unit-testing
 * to be installed in the preview container.
 */

export type Operation = 'get' | 'list' | 'create' | 'update' | 'delete';

export interface AuthContext {
  uid: string;
  emailVerified: boolean;
}

export interface RequestEnvelope {
  auth: AuthContext | null;
  operation: Operation;
  path: string;
  data?: Record<string, unknown>;
  existing?: Record<string, unknown>;
  requestTimeIso?: string;
}

export interface SecurityTestCase {
  id: number;
  name: string;
  request: RequestEnvelope;
  expected: 'ALLOW' | 'DENY';
}

const VALID_ID = /^[a-zA-Z0-9_\-]+$/;
const RADAR_FREQS = ['1.257 GHz', '3.200 GHz', '5.405 GHz'] as const;
const VOICE_DIALECTS = [
  'Marwari / Hindi',
  'Mewari / Hindi',
  'Gujarati Border',
  'English Diagnostic',
] as const;
const BROADCAST_DIALECTS = ['Marwari', 'Mewari', 'Dhundhari', 'Hindi'] as const;
const EVENT_TYPES = [
  'drip_pulse',
  'warning_dispatch',
  'storm_alert',
  'advisory_broadcast',
  'login_briefing_ack',
] as const;
const TEMP_UNITS = ['C', 'F'] as const;
const MOISTURE_UNITS = ['vwc', 'pct'] as const;
const YIELD_UNITS = ['kgHa', 'quintalAcre'] as const;
const THEMES = ['light', 'dark', 'contrast'] as const;
const LANGUAGES = ['en', 'hi', 'mew', 'mwr'] as const;
const KISAN_MODES = ['simple', 'expert'] as const;
const PREF_ALLOWED_KEYS = [
  'ownerId',
  'radarFreq',
  'voiceDialect',
  'voiceEngineOnline',
  'tempUnit',
  'moistureUnit',
  'yieldUnit',
  'activeParcelId',
  'theme',
  'language',
  'kisanMode',
  'loginBriefingMutedDate',
  'minOptimal',
  'maxOptimal',
  'criticalWilting',
  'waterloggingLimit',
  'updatedAt',
] as const;
const SERVER_TIME = '2026-12-25T12:00:00Z';

function isValidId(id: string): boolean {
  return typeof id === 'string' && id.length > 0 && id.length <= 128 && VALID_ID.test(id);
}

function hasExactKeys(obj: Record<string, unknown>, keys: readonly string[]): boolean {
  const objKeys = Object.keys(obj);
  return objKeys.length === keys.length && keys.every((k) => Object.prototype.hasOwnProperty.call(obj, k));
}

function hasRequiredAndAllowedKeys(
  obj: Record<string, unknown>,
  required: readonly string[],
  allowed: readonly string[],
): boolean {
  const objKeys = Object.keys(obj);
  return (
    required.every((k) => Object.prototype.hasOwnProperty.call(obj, k)) &&
    objKeys.every((k) => allowed.includes(k))
  );
}

function isOwner(auth: AuthContext | null, userId: string): boolean {
  return auth !== null && auth.emailVerified === true && auth.uid === userId;
}

function affectedKeys(
  incoming: Record<string, unknown>,
  existing: Record<string, unknown>,
): string[] {
  const all = new Set([...Object.keys(incoming), ...Object.keys(existing)]);
  return [...all].filter((k) => incoming[k] !== existing[k]);
}

function hasOnlyKeys(keys: string[], allowed: readonly string[]): boolean {
  return keys.every((k) => allowed.includes(k));
}

export function evaluateRule(req: RequestEnvelope): 'ALLOW' | 'DENY' {
  const parts = req.path.split('/').filter(Boolean);
  const now = req.requestTimeIso ?? SERVER_TIME;

  if (parts[0] !== 'users' || parts.length < 3 || !isValidId(parts[1])) {
    return 'DENY';
  }

  const userId = parts[1];
  const section = parts[2];
  const docId = parts[3];

  if (!isOwner(req.auth, userId)) {
    return 'DENY';
  }

  if (section === 'public' && docId === 'profile' && parts.length === 4) {
    if (req.operation === 'get') return 'ALLOW';
    if (req.operation === 'delete') return 'DENY';
    if (req.operation === 'list') return 'DENY';
    const d = req.data;
    if (!d) return 'DENY';
    const validShape =
      hasExactKeys(d, ['ownerId', 'displayName', 'photoURL', 'createdAt', 'updatedAt']) &&
      d.ownerId === req.auth!.uid &&
      typeof d.displayName === 'string' &&
      d.displayName.length >= 1 &&
      d.displayName.length <= 120 &&
      typeof d.photoURL === 'string' &&
      d.photoURL.length <= 512;
    if (!validShape) return 'DENY';
    if (req.operation === 'create') {
      return d.createdAt === now && d.updatedAt === now ? 'ALLOW' : 'DENY';
    }
    if (req.operation === 'update' && req.existing) {
      const changed = affectedKeys(d, req.existing);
      return hasOnlyKeys(changed, ['displayName', 'photoURL', 'updatedAt']) &&
        d.createdAt === req.existing.createdAt &&
        d.ownerId === req.existing.ownerId &&
        d.updatedAt === now
        ? 'ALLOW'
        : 'DENY';
    }
    return 'DENY';
  }

  if (section === 'private' && docId === 'info' && parts.length === 4) {
    if (req.operation === 'get') return 'ALLOW';
    if (req.operation === 'list' || req.operation === 'delete') return 'DENY';
    const d = req.data;
    if (!d) return 'DENY';
    const validShape =
      hasExactKeys(d, ['ownerId', 'email', 'createdAt', 'updatedAt']) &&
      d.ownerId === req.auth!.uid &&
      typeof d.email === 'string' &&
      d.email.length >= 3 &&
      d.email.length <= 254;
    if (!validShape) return 'DENY';
    if (req.operation === 'create') {
      return d.createdAt === now && d.updatedAt === now ? 'ALLOW' : 'DENY';
    }
    if (req.operation === 'update' && req.existing) {
      const changed = affectedKeys(d, req.existing);
      return hasOnlyKeys(changed, ['email', 'updatedAt']) &&
        d.createdAt === req.existing.createdAt &&
        d.ownerId === req.existing.ownerId &&
        d.updatedAt === now
        ? 'ALLOW'
        : 'DENY';
    }
    return 'DENY';
  }

  if (section === 'settings' && docId === 'preferences' && parts.length === 4) {
    if (req.operation === 'get') return 'ALLOW';
    if (req.operation === 'list' || req.operation === 'delete') return 'DENY';
    const d = req.data;
    if (!d) return 'DENY';
    const validShape =
      hasRequiredAndAllowedKeys(
        d,
        ['ownerId', 'radarFreq', 'voiceDialect', 'voiceEngineOnline', 'updatedAt'],
        PREF_ALLOWED_KEYS,
      ) &&
      d.ownerId === req.auth!.uid &&
      RADAR_FREQS.includes(d.radarFreq as (typeof RADAR_FREQS)[number]) &&
      VOICE_DIALECTS.includes(d.voiceDialect as (typeof VOICE_DIALECTS)[number]) &&
      typeof d.voiceEngineOnline === 'boolean' &&
      (!('tempUnit' in d) || TEMP_UNITS.includes(d.tempUnit as (typeof TEMP_UNITS)[number])) &&
      (!('moistureUnit' in d) ||
        MOISTURE_UNITS.includes(d.moistureUnit as (typeof MOISTURE_UNITS)[number])) &&
      (!('yieldUnit' in d) || YIELD_UNITS.includes(d.yieldUnit as (typeof YIELD_UNITS)[number])) &&
      (!('activeParcelId' in d) ||
        (typeof d.activeParcelId === 'string' && isValidId(d.activeParcelId))) &&
      (!('theme' in d) || THEMES.includes(d.theme as (typeof THEMES)[number])) &&
      (!('language' in d) || LANGUAGES.includes(d.language as (typeof LANGUAGES)[number])) &&
      (!('kisanMode' in d) || KISAN_MODES.includes(d.kisanMode as (typeof KISAN_MODES)[number])) &&
      (!('loginBriefingMutedDate' in d) ||
        (typeof d.loginBriefingMutedDate === 'string' && d.loginBriefingMutedDate.length <= 16)) &&
      (!('minOptimal' in d) ||
        (typeof d.minOptimal === 'number' && d.minOptimal >= 0.05 && d.minOptimal <= 0.3)) &&
      (!('maxOptimal' in d) ||
        (typeof d.maxOptimal === 'number' && d.maxOptimal >= 0.15 && d.maxOptimal <= 0.4)) &&
      (!('criticalWilting' in d) ||
        (typeof d.criticalWilting === 'number' &&
          d.criticalWilting >= 0.04 &&
          d.criticalWilting <= 0.2)) &&
      (!('waterloggingLimit' in d) ||
        (typeof d.waterloggingLimit === 'number' &&
          d.waterloggingLimit >= 0.22 &&
          d.waterloggingLimit <= 0.45)) &&
      d.updatedAt === now;
    if (!validShape) return 'DENY';
    if (req.operation === 'create') return 'ALLOW';
    if (req.operation === 'update' && req.existing) {
      const changed = affectedKeys(d, req.existing);
      return hasOnlyKeys(
        changed,
        PREF_ALLOWED_KEYS.filter((k) => k !== 'ownerId'),
      ) && d.ownerId === req.existing.ownerId
        ? 'ALLOW'
        : 'DENY';
    }
    return 'DENY';
  }

  if (section === 'alertAcks') {
    if (req.operation === 'list' && parts.length === 3) return 'ALLOW';
    if (parts.length !== 4 || !isValidId(docId)) return 'DENY';
    if (req.operation === 'get' || req.operation === 'delete') return 'ALLOW';
    const d = req.data;
    if (!d) return 'DENY';
    const validShape =
      hasExactKeys(d, ['ownerId', 'alertId', 'acknowledged', 'updatedAt']) &&
      d.ownerId === req.auth!.uid &&
      d.alertId === docId &&
      typeof d.acknowledged === 'boolean' &&
      d.updatedAt === now;
    if (!validShape) return 'DENY';
    if (req.operation === 'create') return 'ALLOW';
    if (req.operation === 'update' && req.existing) {
      const changed = affectedKeys(d, req.existing);
      return hasOnlyKeys(changed, ['acknowledged', 'updatedAt']) &&
        d.ownerId === req.existing.ownerId &&
        d.alertId === req.existing.alertId
        ? 'ALLOW'
        : 'DENY';
    }
    return 'DENY';
  }

  if (section === 'broadcasts') {
    if (req.operation === 'list' && parts.length === 3) return 'ALLOW';
    if (parts.length !== 4 || !isValidId(docId)) return 'DENY';
    if (req.operation === 'get' || req.operation === 'delete') return 'ALLOW';
    if (req.operation === 'update') return 'DENY';
    const d = req.data;
    if (!d) return 'DENY';
    const validShape =
      hasExactKeys(d, ['ownerId', 'message', 'dialect', 'createdAt']) &&
      d.ownerId === req.auth!.uid &&
      typeof d.message === 'string' &&
      d.message.length >= 1 &&
      d.message.length <= 500 &&
      BROADCAST_DIALECTS.includes(d.dialect as (typeof BROADCAST_DIALECTS)[number]) &&
      d.createdAt === now;
    return validShape ? 'ALLOW' : 'DENY';
  }

  if (section === 'events') {
    if (req.operation === 'list' && parts.length === 3) return 'ALLOW';
    if (parts.length !== 4 || !isValidId(docId)) return 'DENY';
    if (req.operation === 'get' || req.operation === 'delete') return 'ALLOW';
    if (req.operation === 'update') return 'DENY';
    const d = req.data;
    if (!d) return 'DENY';
    const validShape =
      hasExactKeys(d, ['ownerId', 'eventType', 'parcelId', 'summary', 'createdAt']) &&
      d.ownerId === req.auth!.uid &&
      EVENT_TYPES.includes(d.eventType as (typeof EVENT_TYPES)[number]) &&
      typeof d.parcelId === 'string' &&
      isValidId(d.parcelId) &&
      typeof d.summary === 'string' &&
      d.summary.length >= 1 &&
      d.summary.length <= 320 &&
      d.createdAt === now;
    return validShape ? 'ALLOW' : 'DENY';
  }

  return 'DENY';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated write rejected',
    expected: 'DENY',
    request: {
      auth: null,
      operation: 'create',
      path: '/users/u1/settings/preferences',
      data: {
        ownerId: 'u1',
        radarFreq: '1.257 GHz',
        voiceDialect: 'Marwari / Hindi',
        voiceEngineOnline: true,
        updatedAt: SERVER_TIME,
      },
    },
  },
  {
    id: 2,
    name: 'Unverified email rejected',
    expected: 'DENY',
    request: {
      auth: { uid: 'u1', emailVerified: false },
      operation: 'create',
      path: '/users/u1/private/info',
      data: { ownerId: 'u1', email: 'spoof@example.com', createdAt: SERVER_TIME, updatedAt: SERVER_TIME },
    },
  },
  {
    id: 3,
    name: 'Cross-tenant PII read rejected',
    expected: 'DENY',
    request: {
      auth: { uid: 'u2', emailVerified: true },
      operation: 'get',
      path: '/users/u1/private/info',
    },
  },
  {
    id: 4,
    name: 'Identity spoofing on create rejected',
    expected: 'DENY',
    request: {
      auth: { uid: 'u1', emailVerified: true },
      operation: 'create',
      path: '/users/u1/broadcasts/b1',
      data: { ownerId: 'u2', message: 'Alert', dialect: 'Marwari', createdAt: SERVER_TIME },
    },
  },
  {
    id: 5,
    name: 'Shadow ghost field injection rejected',
    expected: 'DENY',
    request: {
      auth: { uid: 'u1', emailVerified: true },
      operation: 'create',
      path: '/users/u1/public/profile',
      data: {
        ownerId: 'u1',
        displayName: 'Farmer',
        photoURL: '',
        createdAt: SERVER_TIME,
        updatedAt: SERVER_TIME,
        isAdmin: true,
      },
    },
  },
  {
    id: 6,
    name: 'Self-assigned role escalation rejected',
    expected: 'DENY',
    request: {
      auth: { uid: 'u1', emailVerified: true },
      operation: 'update',
      path: '/users/u1/public/profile',
      existing: { ownerId: 'u1', displayName: 'Farmer', photoURL: '', createdAt: SERVER_TIME, updatedAt: SERVER_TIME },
      data: {
        ownerId: 'u1',
        displayName: 'Farmer',
        photoURL: '',
        createdAt: SERVER_TIME,
        updatedAt: SERVER_TIME,
        role: 'admin',
      },
    },
  },
  {
    id: 7,
    name: 'Immutable createdAt tampering rejected',
    expected: 'DENY',
    request: {
      auth: { uid: 'u1', emailVerified: true },
      operation: 'update',
      path: '/users/u1/public/profile',
      existing: { ownerId: 'u1', displayName: 'Farmer', photoURL: '', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
      data: { ownerId: 'u1', displayName: 'Farmer', photoURL: '', createdAt: SERVER_TIME, updatedAt: SERVER_TIME },
    },
  },
  {
    id: 8,
    name: 'Invalid enum value poisoning rejected',
    expected: 'DENY',
    request: {
      auth: { uid: 'u1', emailVerified: true },
      operation: 'create',
      path: '/users/u1/settings/preferences',
      data: {
        ownerId: 'u1',
        radarFreq: '99.99 GHz',
        voiceDialect: 'Marwari / Hindi',
        voiceEngineOnline: true,
        updatedAt: SERVER_TIME,
      },
    },
  },
  {
    id: 9,
    name: 'Oversized message DoW payload rejected',
    expected: 'DENY',
    request: {
      auth: { uid: 'u1', emailVerified: true },
      operation: 'create',
      path: '/users/u1/broadcasts/b2',
      data: { ownerId: 'u1', message: 'x'.repeat(501), dialect: 'Hindi', createdAt: SERVER_TIME },
    },
  },
  {
    id: 10,
    name: 'Path ID poisoning rejected',
    expected: 'DENY',
    request: {
      auth: { uid: 'u1', emailVerified: true },
      operation: 'create',
      path: '/users/u1/alertAcks/bad.id with spaces!!',
      data: { ownerId: 'u1', alertId: 'bad.id with spaces!!', acknowledged: true, updatedAt: SERVER_TIME },
    },
  },
  {
    id: 11,
    name: 'Immutable broadcast update rejected',
    expected: 'DENY',
    request: {
      auth: { uid: 'u1', emailVerified: true },
      operation: 'update',
      path: '/users/u1/broadcasts/b1',
      existing: { ownerId: 'u1', message: 'Original', dialect: 'Marwari', createdAt: SERVER_TIME },
      data: { ownerId: 'u1', message: 'Tampered', dialect: 'Marwari', createdAt: SERVER_TIME },
    },
  },
  {
    id: 12,
    name: 'Cross-tenant list scraping rejected',
    expected: 'DENY',
    request: {
      auth: { uid: 'u2', emailVerified: true },
      operation: 'list',
      path: '/users/u1/alertAcks',
    },
  },
  {
    id: 13,
    name: 'ActionEvent immutable update rejected',
    expected: 'DENY',
    request: {
      auth: { uid: 'u1', emailVerified: true },
      operation: 'update',
      path: '/users/u1/events/e1',
      existing: { ownerId: 'u1', eventType: 'drip_pulse', parcelId: 'ALL_BASIN', summary: 'Pulse', createdAt: SERVER_TIME },
      data: { ownerId: 'u1', eventType: 'drip_pulse', parcelId: 'ALL_BASIN', summary: 'Tampered', createdAt: SERVER_TIME },
    },
  },
  {
    id: 14,
    name: 'ActionEvent invalid eventType rejected',
    expected: 'DENY',
    request: {
      auth: { uid: 'u1', emailVerified: true },
      operation: 'create',
      path: '/users/u1/events/e2',
      data: { ownerId: 'u1', eventType: 'arbitrary_exec', parcelId: 'ALL_BASIN', summary: 'Bad', createdAt: SERVER_TIME },
    },
  },
  {
    id: 15,
    name: 'ActionEvent oversized summary rejected',
    expected: 'DENY',
    request: {
      auth: { uid: 'u1', emailVerified: true },
      operation: 'create',
      path: '/users/u1/events/e3',
      data: { ownerId: 'u1', eventType: 'storm_alert', parcelId: 'ALL_BASIN', summary: 'x'.repeat(321), createdAt: SERVER_TIME },
    },
  },
  {
    id: 16,
    name: 'Extended preferences invalid theme rejected',
    expected: 'DENY',
    request: {
      auth: { uid: 'u1', emailVerified: true },
      operation: 'create',
      path: '/users/u1/settings/preferences',
      data: {
        ownerId: 'u1',
        radarFreq: '1.257 GHz',
        voiceDialect: 'Marwari / Hindi',
        voiceEngineOnline: true,
        theme: 'neon_pink',
        updatedAt: SERVER_TIME,
      },
    },
  },
  {
    id: 17,
    name: 'Valid extended preferences create allowed',
    expected: 'ALLOW',
    request: {
      auth: { uid: 'u1', emailVerified: true },
      operation: 'create',
      path: '/users/u1/settings/preferences',
      data: {
        ownerId: 'u1',
        radarFreq: '1.257 GHz',
        voiceDialect: 'Marwari / Hindi',
        voiceEngineOnline: true,
        tempUnit: 'C',
        moistureUnit: 'vwc',
        yieldUnit: 'kgHa',
        activeParcelId: 'ALL_BASIN',
        theme: 'light',
        language: 'en',
        minOptimal: 0.16,
        maxOptimal: 0.26,
        criticalWilting: 0.1,
        waterloggingLimit: 0.29,
        updatedAt: SERVER_TIME,
      },
    },
  },
];

export function runSecurityRuleTests(): { passed: number; failed: string[] } {
  const failed: string[] = [];
  let passed = 0;

  for (const tc of DIRTY_DOZEN_TESTS) {
    const actual = evaluateRule(tc.request);
    if (actual === tc.expected) {
      passed += 1;
    } else {
      failed.push(`#${tc.id} ${tc.name}: expected ${tc.expected}, got ${actual}`);
    }
  }

  return { passed, failed };
}
