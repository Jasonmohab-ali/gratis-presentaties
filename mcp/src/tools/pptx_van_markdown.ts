import type { ToolMetadata, InferSchema } from 'xmcp'
import { lokaal, bestand, tekst } from '../lokaal'

export const metadata: ToolMetadata = {
  name: 'pptx_van_markdown',
  description: 'Maak een nieuwe PPTX met een dia per kop en bewerkbare tekstvakken.',
  annotations: {
    title: 'Van een opzet naar dia’s',
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: false,
  },
}
export const schema = {
  bestand,
  bron: tekst
    .min(1)
    .refine(
      (t) =>
        !t.includes('\uFFFD') &&
        ![...t].some((c) => {
          const code = c.codePointAt(0) ?? 0
          return code >= 0xd800 && code <= 0xdfff
        }),
      'Controleer de tekens van de invoer.',
    )
    .describe(
      'Begin elke dia met # of ## en een titel. Gebruik per dia maximaal 80 titeltekens, 480 teksttekens en 9 tekstregels. Begin een opsomming met een streepje en een spatie.',
    ),
}
export default async function uitvoeren({ bron, bestand: doel }: InferSchema<typeof schema>) {
  return lokaal('omzetten', { bron }, [], doel)
}
