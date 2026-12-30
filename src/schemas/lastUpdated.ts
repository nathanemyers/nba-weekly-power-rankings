import { z } from 'zod'

// Written by scripts/refresh-current-season.mjs as a US Eastern calendar date
export const LastUpdatedSchema = z.object({ date: z.iso.date() })
