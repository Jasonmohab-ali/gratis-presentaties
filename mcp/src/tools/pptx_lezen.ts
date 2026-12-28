import type { ToolMetadata, InferSchema } from 'xmcp'
import { z } from 'zod'
import { lokaal, bestand, vanaf } from '../lokaal'
export const metadata: ToolMetadata = {
  name: 'pptx_lezen',
  description:
    'Lees de tekst en sprekersnotities per dia, vanaf dia 1. Gebruik volgende voor het vervolg.',
  annotations: {
    title: 'Dia’s lezen',
    readOnlyHint: true,
    idempotentHint: true,
    openWorldHint: false,
    destructiveHint: false,
  },
}
export const schema = { bestand, vanaf, aantal: z.number().int().min(1).max(30).default(10) }
export default async function uitvoeren(invoer: InferSchema<typeof schema>) {
  return lokaal('lezen', invoer, [invoer.bestand])
}
