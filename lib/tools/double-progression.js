export function nextDoubleProgression({ repMin, repMax, reps, weight, increment }) {
  if (!Number.isInteger(repMin) || !Number.isInteger(repMax) || repMin < 1 || repMax > 100 || repMax < repMin) {
    return { ok: false, error: 'Enter a rep range with a minimum of at least 1 and a maximum at or above it.' };
  }
  if (!Number.isInteger(reps) || reps < 1 || reps > 100) {
    return { ok: false, error: 'Enter the reps you completed as a whole number of 1 or more.' };
  }
  if (!Number.isFinite(weight) || weight <= 0 || weight > 3300) {
    return { ok: false, error: 'Enter a weight between 1 and 1500 kg.' };
  }
  if (!Number.isFinite(increment) || increment <= 0 || increment > 50) {
    return { ok: false, error: 'Enter a smallest weight jump greater than 0.' };
  }

  if (reps >= repMax) {
    return {
      ok: true,
      action: 'add-weight',
      nextWeight: weight + increment,
      nextReps: repMin,
    };
  }

  return {
    ok: true,
    action: 'add-reps',
    nextWeight: weight,
    nextReps: reps + 1,
  };
}

export function progressionPath(input, limit = 6) {
  const rows = [];
  let reps = input.reps;
  let weight = input.weight;
  for (let step = 0; step < limit; step += 1) {
    const next = nextDoubleProgression({ ...input, reps, weight });
    if (!next.ok) return { ok: false, error: next.error, rows: [], complete: false };
    rows.push(next);
    if (next.action === 'add-weight') return { ok: true, rows, complete: true };
    reps = next.nextReps;
    weight = next.nextWeight;
  }
  return { ok: true, rows, complete: false };
}
