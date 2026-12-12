import { describe, expect, it } from 'vitest'
import { htmlToMarkdown, markdownToHtml } from './markdown-convert'

describe('markdownToHtml', () => {
  it('converts headings and emphasis', () => {
    const html = markdownToHtml('# Titre\n\nTexte en **gras**.')
    expect(html).toContain('<h1>Titre</h1>')
    expect(html).toContain('<strong>gras</strong>')
  })

  it('converts a bullet list', () => {
    const html = markdownToHtml('- un\n- deux')
    expect(html).toContain('<li>un</li>')
    expect(html).toContain('<li>deux</li>')
  })
})

describe('htmlToMarkdown', () => {
  it('converts a heading and a link', () => {
    const md = htmlToMarkdown('<h2>Titre</h2><p><a href="https://example.com">lien</a></p>')
    expect(md).toContain('## Titre')
    expect(md).toContain('[lien](https://example.com)')
  })

  it('converts a bullet list', () => {
    const md = htmlToMarkdown('<ul><li>un</li><li>deux</li></ul>')
    expect(md).toContain('un')
    expect(md).toContain('deux')
  })
})
