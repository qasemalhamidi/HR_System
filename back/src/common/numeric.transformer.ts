import { ValueTransformer } from 'typeorm';

/** PostgreSQL returns NUMERIC as string; expose it as number to the API. */
export const numeric: ValueTransformer = {
  to: (v?: number | null) => v,
  from: (v?: string | null) => (v === null || v === undefined ? v : Number(v)),
};
