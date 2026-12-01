import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { renderMarkdown } from './MarkdownRenderer'

describe('renderMarkdown', () => {
  it('formats inline markdown in paragraphs, quotes and lists without injecting HTML', () => {
    const html = renderToStaticMarkup(
      <div>{renderMarkdown('**Negrita** *cursiva* `código` <script>alert(1)</script>\n> **Cita** *suave* `literal`\n- **Lista** *ítem* `clave`')}</div>
    )

    expect(html).toContain('<strong')
    expect(html).toContain('>Negrita</strong>')
    expect(html).toContain('<em')
    expect(html).toContain('>cursiva</em>')
    expect(html).toContain('<code')
    expect(html).toContain('>código</code>')
    expect(html).toMatch(/<blockquote[^>]*>.*<strong[^>]*>Cita<\/strong>.*<em[^>]*>suave<\/em>.*<code[^>]*>literal<\/code>.*<\/blockquote>/)
    expect(html).toMatch(/<li>.*<strong[^>]*>Lista<\/strong>.*<em[^>]*>ítem<\/em>.*<code[^>]*>clave<\/code>.*<\/li>/)
    expect(html).not.toContain('<script>')
  })
})
