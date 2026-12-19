export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface RailwayWindowPayload {
  dispatchOrderNo?: string;
  windowStartIso?: string;
  windowEndIso?: string;
  maxAllowedDurationMin?: number;
  protectionOfficerAssigned?: boolean;
  speedRestrictionConfirmed?: boolean;
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-railway-window';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: boolean;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const RAILWAY_WINDOW_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'RWW-001',
    title: '铁路天窗调度命令号与作业时长合规校验',
    severity: 'error',
    volatility: 'high',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-20',
  },
  {
    ruleId: 'RWW-002',
    title: '驻站联络员/现场防护员及慢行条件确认校验',
    severity: 'error',
    volatility: 'high',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-20',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluateRailwayWindow(
  payload: RailwayWindowPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];
  const maxDuration = payload.maxAllowedDurationMin ?? 240;

  if (!payload.dispatchOrderNo || payload.dispatchOrderNo.trim().length === 0) {
    findings.push({
      ruleId: 'RWW-001',
      title: '铁路天窗调度命令号与作业时长合规校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'dispatchOrderNo',
      message: '缺少铁路调度命令号，不得安排上道作业。',
    });
  }

  if (payload.windowStartIso && payload.windowEndIso) {
    const startMs = Date.parse(payload.windowStartIso);
    const endMs = Date.parse(payload.windowEndIso);
    if (!Number.isNaN(startMs) && !Number.isNaN(endMs)) {
      const durationMin = Math.round((endMs - startMs) / 60_000);
      if (durationMin <= 0) {
        findings.push({
          ruleId: 'RWW-001',
          title: '铁路天窗调度命令号与作业时长合规校验',
          severity: 'error',
          source: 'deterministic_rule',
          field: 'windowEndIso',
          message: '天窗结束时间必须晚于开始时间。',
        });
      } else if (durationMin > maxDuration) {
        findings.push({
          ruleId: 'RWW-001',
          title: '铁路天窗调度命令号与作业时长合规校验',
          severity: 'error',
          source: 'deterministic_rule',
          field: 'windowEndIso',
          message: `计划天窗时长 ${durationMin} 分钟超过上限 ${maxDuration} 分钟。`,
        });
      }
    }
  }

  if (!payload.protectionOfficerAssigned || !payload.speedRestrictionConfirmed) {
    findings.push({
      ruleId: 'RWW-002',
      title: '驻站联络员/现场防护员及慢行条件确认校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'protectionOfficerAssigned',
      message: '防护员配置或开通后慢行条件尚未确认，存在行车安全隐患。',
    });
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-railway-window',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: false,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(RAILWAY_WINDOW_RULES, now),
    findings,
    disclaimer: '本结果仅为铁路天窗施工计划形式预检参考，现场作业以调度所正式下达命令为准。',
  };
}
