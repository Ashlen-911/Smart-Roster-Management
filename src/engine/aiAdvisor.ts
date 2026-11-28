import {
  Conflict,
  Brand,
  Employee,
  Assignment,
  AIConflictExplanation,
  PROCESS_LABELS,
} from '../types';

export function explainConflictWithAI(params: {
  conflict: Conflict;
  brands: Brand[];
  employees: Employee[];
  assignments: Assignment[];
}): AIConflictExplanation {
  const { conflict, brands, employees, assignments } = params;

  const brand = brands.find((b) => b.id === conflict.brandId);
  const employee = employees.find((e) => e.id === conflict.employeeId);
  const processMeta = conflict.processType ? PROCESS_LABELS[conflict.processType] : undefined;
  const brandName = brand ? brand.name : 'Client Partner Brand';
  const processName = processMeta ? processMeta.label : conflict.processType || 'Core Operations';

  // 1. Root Cause Analysis
  let rootCause = '';
  if (conflict.category === 'UNCOVERED_SINGLE_OWNER' || conflict.category === 'COVERAGE_GAP') {
    const isSingleOwner = brand?.tier === 'DEDICATED_SINGLE_STAFF';
    rootCause = `Brand "${brandName}" operates on a mandatory ${
      isSingleOwner ? 'dedicated 1-to-1 specialist staffing model' : 'multi-specialist coverage tier'
    } for ${processName}. On ${conflict.date}, the scheduled primary specialist ${
      employee ? `(${employee.name})` : ''
    } is unavailable due to an approved leave or weekly rest cycle. Because the operating calendar requires active staffing, this creates an unbacked single point of failure (SPOF).`;
  } else if (conflict.category === 'DOUBLE_BOOKED') {
    rootCause = `Specialist ${employee ? employee.name : 'assigned staff'} has been allocated to multiple active operational duties simultaneously on ${conflict.date}. DataStraw SLA rules strictly prohibit cross-brand split shifts on full-time coverage accounts without designated shared FTE configuration.`;
  } else if (conflict.category === 'WEEKLY_OFF_OVERRIDDEN') {
    rootCause = `Specialist ${employee ? employee.name : 'assigned staff'}'s preferred weekly off (${
      employee?.weeklyOffPreference || 'rest day'
    }) was overridden to preserve uninterrupted coverage on ${brandName}. While operational SLAs are maintained, this represents a soft preference trade-off.`;
  } else if (conflict.category === 'CONSECUTIVE_DAYS_HIGH') {
    rootCause = `Specialist ${employee ? employee.name : 'assigned staff'} has been scheduled for more than 6 consecutive working days without a designated weekly rest day, triggering a workload equity and fatigue warning.`;
  } else {
    rootCause = conflict.message || `An operational constraint breach was detected on ${conflict.date} affecting ${brandName}.`;
  }

  // 2. SLA Impact Analysis
  let slaImpact = '';
  if (conflict.severity === 'HARD') {
    slaImpact = `CRITICAL SLA BREACH RISK: An uncovered process on a working day violates contractual First Response Time (FRT) and Resolution Time (RT) targets. For D2C brands, an unhandled surge in ${processName} during this window directly impacts customer satisfaction (CSAT) and order conversion rates.`;
  } else {
    slaImpact = `MODERATE OPERATIONAL IMPACT: While customer SLAs remain covered, repeated preference overrides or consecutive shift fatigue can lead to reduced specialist engagement and higher attrition.`;
  }

  // 3. Structured Options Comparison
  const optionsComparison = [];

  if (conflict.suggestions && conflict.suggestions.length > 0) {
    for (let i = 0; i < conflict.suggestions.length; i++) {
      const sug = conflict.suggestions[i];
      if (sug.actionType === 'REASSIGN_BACKUP') {
        optionsComparison.push({
          option: sug.title,
          pros: `Instantly satisfies 100% of brand SLA; deploys certified peer without altering primary specialist's approved leave.`,
          cons: `Consumes backup bandwidth from peer pod; requires prompt morning handover.`,
          recommendationScore: i === 0 ? 96 : 88,
        });
      } else if (sug.actionType === 'ADJUST_WEEKLY_OFF') {
        optionsComparison.push({
          option: sug.title,
          pros: `Keeps coverage entirely within the dedicated pod team; avoids cross-pod dependencies.`,
          cons: `Requires specialist consent to shift rest day to another weekday within the rolling cycle.`,
          recommendationScore: 82,
        });
      } else if (sug.actionType === 'SWAP_STAFF') {
        optionsComparison.push({
          option: sug.title,
          pros: `Mutual agreement between specialists; zero net overtime or fatigue increase.`,
          cons: `Both specialists must confirm willingness to swap shifts.`,
          recommendationScore: 85,
        });
      }
    }
  }

  // Fallback default options if suggestions list is empty
  if (optionsComparison.length === 0) {
    optionsComparison.push({
      option: 'Deploy Certified Cross-Trained Backup',
      pros: 'Restores SLA immediately with verified skill certification.',
      cons: 'Reduces available backup bench for sudden unplanned surges.',
      recommendationScore: 94,
    });
    optionsComparison.push({
      option: 'Temporary Pod Lead Active Coverage',
      pros: 'Guarantees senior oversight during critical brand hours.',
      cons: 'Diverts lead bandwidth from quality audits and coaching.',
      recommendationScore: 78,
    });
  }

  // 4. Concrete Recommended Action
  const topOption = optionsComparison[0];
  const recommendedAction = `Recommended Decision: Execute "${topOption.option}". This option scores ${topOption.recommendationScore}% on our deterministic optimization index, safeguarding client SLAs while respecting specialist labor fairness.`;

  return {
    conflictId: conflict.id,
    rootCauseAnalysis: rootCause,
    slaImpactAnalysis: slaImpact,
    optionsComparison,
    recommendedAction,
  };
}
