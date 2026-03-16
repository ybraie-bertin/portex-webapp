export const OFFSET_MIN = Number(process.env.TIME_OFFSET_MINUTES || 0);
export function getServerNow() {
  return new Date(Date.now() + OFFSET_MIN * 60_000);
}
