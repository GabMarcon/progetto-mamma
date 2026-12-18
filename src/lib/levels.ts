const LEVEL_LABELS: Record<'A2' | 'B1' | 'B2', string> = {
  A2: 'Base Essencial (A2)',
  B1: 'Intermediário (B1)',
  B2: 'Fluência Natural (B2)',
};

export function formatLevelLabel(level: 'A2' | 'B1' | 'B2'): string {
  return LEVEL_LABELS[level] ?? level;
}
