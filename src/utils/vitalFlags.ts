export type VitalFlag = 'high' | 'low' | null;

export interface ParsedVitalCell {
  label: string;
  value: string;
  flag: VitalFlag;
}

function evaluateVitalFlag(label: string, value: string): VitalFlag {
  const upper = label.toUpperCase();

  // Blood Pressure: SBP < 90 (low) or SBP >= 160 (high)
  if (upper === 'BP') {
    const bpMatch = value.match(/(\d{2,3})\s*\/\s*(\d{2,3})/);
    if (bpMatch) {
      const sbp = Number(bpMatch[1]);
      if (Number.isFinite(sbp)) {
        if (sbp < 90) return 'low';
        if (sbp >= 160) return 'high';
      }
    }
    return null;
  }

  // Heart Rate: > 100 (high) or < 50 (low)
  if (upper === 'HR') {
    const hrMatch = value.match(/(\d+(?:\.\d+)?)/);
    if (hrMatch) {
      const hr = Number(hrMatch[1]);
      if (Number.isFinite(hr)) {
        if (hr > 100) return 'high';
        if (hr < 50) return 'low';
      }
    }
    return null;
  }

  // Respiratory Rate: > 20 (high)
  if (upper === 'RR') {
    const rrMatch = value.match(/(\d+(?:\.\d+)?)/);
    if (rrMatch) {
      const rr = Number(rrMatch[1]);
      if (Number.isFinite(rr)) {
        if (rr > 20) return 'high';
      }
    }
    return null;
  }

  // Temperature: >= 38.0°C / 100.4°F (high) or < 36.0°C / 96.8°F (low)
  if (upper === 'TEMP' || upper === 'T') {
    const tempMatch = value.match(/(\d+(?:\.\d+)?)/);
    if (tempMatch) {
      const temp = Number(tempMatch[1]);
      if (Number.isFinite(temp)) {
        const isFahrenheit = /°?\s*F\b/i.test(value) || temp > 50;
        if (isFahrenheit) {
          if (temp >= 100.4) return 'high';
          if (temp < 96.8) return 'low';
        } else {
          if (temp >= 38.0) return 'high';
          if (temp < 36.0) return 'low';
        }
      }
    }
    return null;
  }

  // SpO2: < 94% (low)
  if (upper === 'SPO2' || upper === 'SPO₂') {
    const spo2Match = value.match(/(\d+(?:\.\d+)?)\s*%/);
    if (spo2Match) {
      const spo2 = Number(spo2Match[1]);
      if (Number.isFinite(spo2) && spo2 < 94) {
        return 'low';
      }
    }
    return null;
  }

  return null;
}

/**
 * Parses clinical vitals strings (e.g. "T 38.4°C · BP 84/52 mmHg · HR 118/min · RR 24/min · SpO2 93%")
 * into tabular cells annotated with subtle EMR high/low clinical threshold flags.
 */
export function parseVitalsWithFlags(raw: string): ParsedVitalCell[] {
  const parts = raw
    .split(/\s*·\s*/)
    .map((p) => p.trim())
    .filter(Boolean);

  return parts.map((segment) => {
    const match = segment.match(/^(Temp|T|BP|HR|RR|SpO2|SpO₂|BMI|EF)\s+(.+)$/i);
    if (match) {
      let label = match[1].toUpperCase();
      if (label === 'T') label = 'TEMP';
      if (label === 'SPO2') label = 'SpO₂';
      const value = match[2].trim();
      return {
        label,
        value,
        flag: evaluateVitalFlag(label, value),
      };
    }
    return { label: 'NOTE', value: segment, flag: null };
  });
}
