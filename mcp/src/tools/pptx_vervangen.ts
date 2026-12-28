import type { ToolMetadata, InferSchema } from 'xmcp'
import { z } from 'zod'
import { lokaal, bestand, uitvoer, tekst } from '../lokaal'
export const metadata: ToolMetadata = {
  name: 'pptx_vervangen',
  description:
    'Vervang een letterlijk stuk tekst binnen tekstfragmenten op één dia of alle dia’s. Laat sprekersnotities intact.',
  annotations: {
    title: 'Diatekst vervangen',
    readOnlyHint: false,
    idempotentHint: false,
    openWorldHint: false,
    destructiveHint: false,
  },
}
export const schema = {
  bron: bestand,
  uitvoer,
  dia: z.number().int().min(1).optional(),
  zoek: tekst.min(1).max(350),
  vervang: tekst.max(800),
}
export default async function uitvoeren(invoer: InferSchema<typeof schema>) {
  return lokaal('vervangen', invoer, [invoer.bron], invoer.uitvoer)
}
