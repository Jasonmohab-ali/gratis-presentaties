import type { ToolMetadata, InferSchema } from 'xmcp'
import { z } from 'zod'
import { lokaal, bestand, tekst } from '../lokaal'
export const metadata: ToolMetadata = {
  name: 'pptx_maken',
  description:
    'Maak een nieuwe breedbeeldpresentatie met titels, tekst en optionele sprekersnotities.',
  annotations: {
    title: 'Presentatie maken',
    readOnlyHint: false,
    idempotentHint: false,
    openWorldHint: false,
    destructiveHint: false,
  },
}
export const schema = {
  bestand,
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
  return lokaal('maken', invoer, [], invoer.bestand)
}
