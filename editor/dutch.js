import labels from './nl.json' with { type: 'json' }

// Only exact UI phrases are replaced. Each placeholder keeps its original expression.
const phrases = {
  'Previous row of {}': 'Vorige rij van {}',
  'Next row of {}': 'Volgende rij van {}',
  'More {}': 'Meer {}',
  '{} options': 'Opties voor {}',
  '{} list': 'Lijst met {}',
  'Increase {}': '{} verhogen',
  'Decrease {}': '{} verlagen',
  'Sound: {}': 'Geluid · {}',
  'Zoom out ({}+-)': 'Uitzoomen ({}+-)',
  'Zoom in ({}+=)': 'Inzoomen ({}+=)',
  'Preparing {} slides as PNG images…': '{} dia’s voorbereiden als PNG…',
  '{} slides downloaded as PNG images.': '{} dia’s gedownload als PNG.',
  '{} slides': '{} dia’s',
  'Duplicate {}': '{} dupliceren',
  'Delete {}': '{} verwijderen',
  'Reset {}': '{} herstellen',
  '{} (Accents turned)': '{} (accenten verschoven)',
  '{} (Accents turned twice)': '{} (accenten tweemaal verschoven)',
  '{} of {}': '{} van {}',
  'Open {}': '{} openen',
  'Delete “{}”?': '‘{}’ verwijderen?',
}

// Translate UI literals before bundling. Document content and runtime values never enter this pass.
export default function dutch() {
  return {
    name: 'nederlandse-interface',
    apply: 'build',
    enforce: 'pre',
    transform(code, id) {
      const file = id.split('/src/').pop()
      if (
        !id.includes('/src/') ||
        id.includes('/node_modules/') ||
        !file.endsWith('.js') ||
        /^(engine|core|vendor|assets|collab)\//.test(file)
      )
        return
      const edits = []
      function visit(node, parent) {
        if (!node || typeof node !== 'object') return
        if (Array.isArray(node)) {
          for (const child of node) visit(child, parent)
          return
        }
        if (
          node.type === 'TemplateLiteral' &&
          parent?.type !== 'TaggedTemplateExpression'
        ) {
          const key = node.quasis.map((part) => part.value.raw).join('{}')
          if (Object.hasOwn(phrases, key)) {
            const parts = phrases[key].split('{}')
            if (parts.length !== node.quasis.length)
              throw Error('Onjuist aantal velden in ' + key)
            node.quasis.forEach((part, index) => {
              if (part.value.raw !== parts[index])
                edits.push([part.start, part.end, parts[index]])
            })
          }
        }
        if (
          node.type === 'Literal' &&
          typeof node.value === 'string' &&
          Object.hasOwn(labels, node.value)
        ) {
          const value = node.value
          if (
            parent.type === 'VariableDeclarator' &&
            /^[A-Z_]+$/.test(parent.id?.name)
          )
            return
          if (file === 'lib/puter.js' || file === 'cloud.js') return
          if (
            [
              'Paper',
              'Office',
              'Documents',
              'Presentations',
              'Spreadsheets',
              'Error',
              'Object',
              'Date',
              'Number',
              'String',
              'Unknown',
              'NoneType',
              'Boolean',
              'Array',
              'Symbol',
              'PageUp',
              'PageDown',
              'Space',
              'CapsLock',
              'Backspace',
              'ArrowLeft',
              'ArrowRight',
            ].includes(value)
          )
            return
          const key = parent.key?.name ?? parent.key?.value
          if (
            parent.key === node ||
            [
              'BinaryExpression',
              'SwitchCase',
              'MemberExpression',
              'ImportDeclaration',
              'ExportNamedDeclaration',
            ].includes(parent.type)
          )
            return
          if (
            parent.type === 'Property' &&
            ![
              'label',
              'ariaLabel',
              'menuLabel',
              'title',
              'placeholder',
              'aria-label',
              'description',
              'hint',
              'tooltip',
              'help',
              'message',
              'detail',
              'body',
              'text',
              'caption',
              'subtitle',
              'heading',
              'prompt',
              'emptyText',
              'alt',
            ].includes(key) &&
            !value.startsWith('Untitled ')
          )
            return
          if (parent.type === 'CallExpression') {
            const fn = parent.callee.name ?? parent.callee.property?.name ?? ''
            if (
              /resolvedTheme|font|^make[A-Z]|^is[A-Z]|^find[A-Z]|^parse|^resolve|themeBy|^lookup/.test(
                fn,
              )
            )
              return
            if (
              /^(?:icon|icons|lucideIcon)$|includes|endsWith|startsWith|matches|querySelector|addEventListener|closest|createElement|classList|has|register|^get$|^is/.test(
                fn,
              ) ||
              (parent.arguments[1] === node &&
                fn !== 'viewButton' &&
                /button|Button|btn|tool|action/.test(fn))
            )
              return
          }
          if (
            [
              'Home',
              'Insert',
              'Delete',
              'End',
              'Backspace',
              'Shift',
              'Enter',
              'Escape',
              'Tab',
              'Control',
              'Meta',
              'Alt',
            ].includes(value) &&
            /key\b|shortcut|\.code\b|\bkeys\b/i.test(
              code.slice(Math.max(0, node.start - 30), node.start),
            )
          )
            return
          if (
            ['Documents', 'Presentations', 'Spreadsheets', 'Normal'].includes(
              value,
            ) &&
            /^(lib|model|cloud)/.test(file)
          )
            return
          if (
            parent.type === 'ArrayExpression' &&
            parent.elements.indexOf(node) > 0 &&
            /^[A-Z][a-zA-Z]+$/.test(value) &&
            /[Ii]con|[Ss]parkles|[Ff]ileText|[Cc]hevron/.test(
              code.slice(parent.start, parent.start + 50),
            )
          )
            return
          edits.push([node.start, node.end, JSON.stringify(labels[value])])
        }
        for (const child of Object.values(node))
          if (child && typeof child === 'object') visit(child, node)
      }
      visit(this.parse(code))
      for (const [a, b, text] of edits.sort((a, b) => b[0] - a[0]))
        code = code.slice(0, a) + text + code.slice(b)
      return { code, map: null }
    },
  }
}
