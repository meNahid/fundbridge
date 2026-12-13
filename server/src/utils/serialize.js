import { Prisma } from '@prisma/client';

/** Convert Prisma Decimal values to plain numbers so JSON output is consistent. */
export function serialize(value) {
  if (value === null || value === undefined) return value;
  if (value instanceof Prisma.Decimal) return value.toNumber();
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(serialize);
  if (typeof value === 'object') {
    const out = {};
    for (const [key, val] of Object.entries(value)) out[key] = serialize(val);
    return out;
  }
  return value;
}

export default serialize;
