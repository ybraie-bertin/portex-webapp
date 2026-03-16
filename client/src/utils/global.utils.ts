export function isNullOrUndefined(val: unknown): val is null | undefined {
  return val === undefined || val === null;
}
