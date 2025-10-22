import { z } from "zod";

export const MethodSchema = z.object({
  args: z.any().optional(), // provider-defined JSON shape
  returns: z.any().optional(),
  description: z.string().optional(),
});

export const ManifestSchema = z.object({
  name: z.string().min(1, "name is required"),
  version: z.string().default("1.0.0"),
  author: z.string().optional(),
  entrypoint: z.string().url().optional(),
  tags: z.array(z.string()).optional(),
  schema: z
    .object({ methods: z.record(MethodSchema).default({}) })
    .default({ methods: {} }),
});

export type Manifest = z.infer<typeof ManifestSchema>;
