class RulesService {
  constructor() {
    this.rules = [
      { id: 'rule-latency', name: 'High Latency SLA Breach', metric: 'LATENCY_MS', op: 'GT', threshold: 100, severity: 'HIGH' },
      { id: 'rule-loss', name: 'Packet Drop Critical Alarm', metric: 'PACKET_LOSS_PERCENT', op: 'GT', threshold: 5, severity: 'CRITICAL' },
      { id: 'rule-cpu', name: 'Host CPU Saturation', metric: 'CPU_UTILIZATION_PERCENT', op: 'GT', threshold: 90, severity: 'CRITICAL' }
    ];
  }

  getRules() {
    return this.rules.map(r => ({ ...r }));
  }

  evaluate(metricType, value) {
    const numValue = Number(value);
    if (typeof metricType !== 'string' || !metricType.trim() || !Number.isFinite(numValue)) {
      return [];
    }
    const targetMetric = metricType.trim();
    const matched = [];
    for (const r of this.rules) {
      if (r.metric !== targetMetric) continue;
      if (
        (r.op === 'GT' && numValue > r.threshold) ||
        (r.op === 'GTE' && numValue >= r.threshold) ||
        (r.op === 'LT' && numValue < r.threshold) ||
        (r.op === 'LTE' && numValue <= r.threshold) ||
        (r.op === 'EQ' && numValue === r.threshold)
      ) {
        matched.push({ ...r });
      }
    }
    return matched;
  }
}

module.exports = new RulesService();
