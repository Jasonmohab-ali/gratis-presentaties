import { opschonen } from './opschonen.ts'
import { DEFAULT_THEME_XML } from './thema.ts'
import { pakket, vrij, begin, typen, relaties, office, xmlKop, type Onderdeel } from './pakket.ts'

const mime = 'application/vnd.openxmlformats-officedocument.presentationml.'
const ruimte = `xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="${office}"`
const groep =
  '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'
const basis = `<p:cSld><p:spTree>${groep}</p:spTree></p:cSld>`
const kleuren = '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>'

function verbinding(nr: number, type: string, doel: string): string {
  return `<Relationship Id="rId${nr}" Type="${office}/${type}" Target="${doel}"/>`
}

function koppel(pad: string, inhoud: string): Onderdeel {
  return { pad, xml: `${xmlKop}<Relationships xmlns="${relaties}">${inhoud}</Relationships>` }
}

function veld(titel: boolean, tekst: string): string {
  const nr = titel ? 2 : 3
  const naam = titel ? 'Titel' : 'Inhoud'
  const y = titel ? 525000 : 2300000
  const hoogte = titel ? 1610000 : 4060000
  const kleur = titel ? 'A53614' : '1C2C41'
  const grootte = titel ? 3400 : 2200
  const regels: string[] = []
  for (const regel of tekst.split('\n')) {
    const inhoud = regel.startsWith('- ') ? `• ${regel.slice(2)}` : regel
    regels.push(
      `<a:p><a:r><a:rPr lang="nl-NL" sz="${grootte}" b="${titel ? 1 : 0}"><a:solidFill><a:srgbClr val="${kleur}"/></a:solidFill><a:latin typeface="Calibri"/></a:rPr><a:t>${vrij(inhoud)}</a:t></a:r></a:p>`,
    )
  }
  const vorm = `<a:xfrm><a:off x="720000" y="${y}"/><a:ext cx="10752000" cy="${hoogte}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/><a:ln><a:noFill/></a:ln>`
  const vak = titel ? '<p:ph type="title"/>' : ''
  return `<p:sp><p:nvSpPr><p:cNvPr id="${nr}" name="${naam}"/><p:cNvSpPr txBox="1"/><p:nvPr>${vak}</p:nvPr></p:nvSpPr><p:spPr>${vorm}</p:spPr><p:txBody><a:bodyPr wrap="square" anchor="t"><a:normAutofit/></a:bodyPr><a:lstStyle/>${regels.join('')}</p:txBody></p:sp>`
}

function dia(titel: string, tekst: string): string {
  if (!titel) throw new Error('Zet na # een titel voor de dia.')
  if (titel.length > 80 || tekst.length > 480 || tekst.split('\n').length > 9)
    throw new Error(
      'Houd de titel onder 81 tekens. Gebruik per dia maximaal 480 tekens en 9 tekstregels.',
    )
  const vakken = veld(true, titel) + (tekst ? veld(false, tekst) : '')
  return `${xmlKop}<p:sld ${ruimte}><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="FFFCF8"/></a:solidFill></p:bgPr></p:bg><p:spTree>${groep}${vakken}</p:spTree></p:cSld>${kleuren}</p:sld>`
}

function leesDias(bron: string): string[] {
  const dias: string[] = []
  let titel = ''
  let regels: string[] = []
  for (const regel of opschonen(bron).split('\n')) {
    if (regel.startsWith('# ') || regel.startsWith('## ')) {
      if (titel) dias.push(dia(titel, regels.join('\n').trim()))
      titel = regel.slice(regel.startsWith('# ') ? 2 : 3).trim()
      if (!titel) throw new Error('Zet na # een titel voor de dia.')
      if (dias.length >= 100) throw new Error('Gebruik hoogstens 100 dia’s.')
      regels = []
    } else if (!titel && regel.trim()) throw new Error('Begin elke dia met # en een titel.')
    else if (titel) regels.push(regel)
  }
  if (!titel) throw new Error('Begin elke dia met # en een titel.')
  dias.push(dia(titel, regels.join('\n').trim()))
  return dias
}

function typeXml(pad: string, naam: string): string {
  return `<Override PartName="/ppt/${pad}" ContentType="${mime}${naam}+xml"/>`
}
export function omzetten(bron: string): Uint8Array {
  const dias = leesDias(bron)
  const delen: Onderdeel[] = [
    begin('ppt/presentation.xml'),
    { pad: 'ppt/theme/theme1.xml', xml: DEFAULT_THEME_XML },
    {
      pad: 'ppt/slideMasters/slideMaster1.xml',
      xml: `${xmlKop}<p:sldMaster ${ruimte}>${basis}<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`,
    },
    {
      pad: 'ppt/slideLayouts/slideLayout1.xml',
      xml: `${xmlKop}<p:sldLayout ${ruimte} type="blank" preserve="1">${basis}${kleuren}</p:sldLayout>`,
    },
    koppel(
      'ppt/slideMasters/_rels/slideMaster1.xml.rels',
      verbinding(1, 'slideLayout', '../slideLayouts/slideLayout1.xml') +
        verbinding(2, 'theme', '../theme/theme1.xml'),
    ),
    koppel(
      'ppt/slideLayouts/_rels/slideLayout1.xml.rels',
      verbinding(1, 'slideMaster', '../slideMasters/slideMaster1.xml'),
    ),
  ]
  const ids: string[] = []
  const links = [verbinding(1, 'slideMaster', 'slideMasters/slideMaster1.xml')]
  const soorten = [
    xmlKop,
    typen,
    typeXml('presentation.xml', 'presentation.main'),
    typeXml('slideMasters/slideMaster1.xml', 'slideMaster'),
    typeXml('slideLayouts/slideLayout1.xml', 'slideLayout'),
    '<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>',
  ]
  for (let i = 0; i < dias.length; i++) {
    const pad = `slides/slide${i + 1}.xml`
    delen.push({ pad: `ppt/${pad}`, xml: dias[i] })
    delen.push(
      koppel(
        `ppt/slides/_rels/slide${i + 1}.xml.rels`,
        verbinding(1, 'slideLayout', '../slideLayouts/slideLayout1.xml'),
      ),
    )
    ids.push(`<p:sldId id="${256 + i}" r:id="rId${2 + i}"/>`)
    links.push(verbinding(2 + i, 'slide', pad))
    soorten.push(typeXml(pad, 'slide'))
  }
  delen.push(koppel('ppt/_rels/presentation.xml.rels', links.join('')))
  delen.push({ pad: '[Content_Types].xml', xml: `${soorten.join('')}</Types>` })
  delen.push({
    pad: 'ppt/presentation.xml',
    xml: `${xmlKop}<p:presentation ${ruimte}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${ids.join('')}</p:sldIdLst><p:sldSz cx="12192000" cy="6858000" type="screen16x9"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`,
  })
  return pakket(delen)
}
