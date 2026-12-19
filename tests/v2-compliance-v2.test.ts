import { describe, it, expect } from 'vitest';
import {
  evaluateRailwayWindow,
  checkRuleFreshness,
  RAILWAY_WINDOW_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-railway-window v2 compliance module', () => {
  it('passes compliant railway skylight window plan', () => {
    const res = evaluateRailwayWindow(
      {
        dispatchOrderNo: 'DD-2026-0891',
        windowStartIso: '2026-12-20T00:30:00Z',
        windowEndIso: '2026-12-20T03:30:00Z',
        maxAllowedDurationMin: 240,
        protectionOfficerAssigned: true,
        speedRestrictionConfirmed: true,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('flags missing dispatch order, excessive duration, and unconfirmed protection', () => {
    const res = evaluateRailwayWindow(
      {
        dispatchOrderNo: '',
        windowStartIso: '2026-12-20T00:00:00Z',
        windowEndIso: '2026-12-20T05:00:00Z',
        maxAllowedDurationMin: 240,
        protectionOfficerAssigned: false,
        speedRestrictionConfirmed: false,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.filter((f) => f.severity === 'error')).toHaveLength(3);
  });

  it('flags stale high-volatility railway rules beyond 90 days', () => {
    const warnings = checkRuleFreshness(RAILWAY_WINDOW_RULES, new Date('2027-04-01T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('90');
  });
});
