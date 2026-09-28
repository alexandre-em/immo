export function bestIndex(values: number[], mode: 'min' | 'max'): number {
  if (values.length === 0) return -1;
  let bestI = 0;
  for (let i = 1; i < values.length; i++) {
    if (mode === 'min' ? values[i] < values[bestI] : values[i] > values[bestI])
      bestI = i;
  }
  return bestI;
}
