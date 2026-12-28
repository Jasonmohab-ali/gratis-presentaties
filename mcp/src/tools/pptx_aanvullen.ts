import type { ToolMetadata, InferSchema } from 'xmcp'
import { z } from 'zod'
import { lokaal, bestand, uitvoer, tekst } from '../lokaal'
export const metadata: ToolMetadata = {
  name: 'pptx_aanvullen',
  description:
    'Voeg dia’s toe met de inhoudsindeling van de presentatie en bewaar een nieuwe PPTX.',
  annotations: {
    title: 'Dia’s toevoegen',
    readOnlyHint: false,
    idempotentHint: false,
    openWorldHint: false,
    destructiveHint: false,
  },
}
export const schema = {
  bron: bestand,
  uitvoer,
  dias: z
    .array(
      z.object({
        titel: tekst.min(1).max(180),
        tekst: tekst.max(1400).default(''),
        notities: tekst.max(4000).optional(),
      }),
    )
    .min(1)
    .max(60),
}
export default async function uitvoeren(invoer: InferSchema<typeof schema>) {
  return lokaal('aanvullen', invoer, [invoer.bron], invoer.uitvoer)
}
