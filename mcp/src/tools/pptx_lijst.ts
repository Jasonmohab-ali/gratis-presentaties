import type { ToolMetadata } from 'xmcp'
import { lokaal } from '../lokaal'
export const metadata: ToolMetadata = {
  name: 'pptx_lijst',
  description:
    'Toon maximaal 200 zichtbare PPTX-bestanden in de gekozen werkmap. Geef alleen namen en bestandsgroottes terug.',
  annotations: {
    title: 'PPTX-bestanden tonen',
    readOnlyHint: true,
    idempotentHint: true,
    openWorldHint: false,
    destructiveHint: false,
  },
}
export const schema = {}
export default async function uitvoeren() {
  return lokaal('lijst')
}
