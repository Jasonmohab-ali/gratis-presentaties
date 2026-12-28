import {
  addContentSlide,
  createPresentation,
  getSlideNotes,
  getSlides,
  getSlideText,
  loadPresentation,
  replaceTextInSlide,
  savePresentation,
  setSlideNotes,
} from '../editor/lib/pptx/src/index.ts'
import { Melding, controleer } from './pakket.mjs'
export { Melding }

export async function actie(taak, p, [invoer]) {
  if (invoer) controleer(invoer, 'ppt/presentation.xml')
  const deck = invoer ? await loadPresentation(invoer) : createPresentation()
  const slides = getSlides(deck)
  if (taak === 'lezen') {
    const dias = slides.slice(p.vanaf - 1, p.vanaf - 1 + p.aantal).map((dia, i) => ({
      nummer: p.vanaf + i,
      tekst: getSlideText(dia),
      notities: getSlideNotes(dia) ?? '',
    }))
    const volgende = p.vanaf + dias.length
    return {
      gegevens: {
        totaal: slides.length,
        dias,
        volgende: volgende <= slides.length ? volgende : null,
      },
    }
  }
  let gewijzigd = 0
  if (taak === 'vervangen') {
    if (p.dia > slides.length) throw new Melding('Deze dia bestaat niet.')
    for (const dia of p.dia ? [slides[p.dia - 1]] : slides)
      gewijzigd += replaceTextInSlide(dia, p.zoek, p.vervang)
    if (!gewijzigd) throw new Melding('Geen overeenkomst gevonden binnen een tekstfragment.')
  } else {
    for (const item of p.dias) {
      const dia = addContentSlide(deck, { title: item.titel, body: item.tekst })
      if (item.notities) setSlideNotes(dia, item.notities)
    }
  }
  const data = await savePresentation(deck)
  const aantal = getSlides(await loadPresentation(data)).length
  return {
    gegevens: {
      dias: aantal,
      ...(gewijzigd ? { gewijzigdeTekstfragmenten: gewijzigd } : { toegevoegd: p.dias.length }),
    },
    data,
  }
}
