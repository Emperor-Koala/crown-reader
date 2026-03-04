import { z } from "zod/v4";

export const Library = z.object({
  id: z.string(),
  name: z.string(),
  root: z.string(),
});
