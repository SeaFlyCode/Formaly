import { marked } from 'marked'
import * as TurndownService from 'turndown'

export function markdownToHtml(text: string): string {
  return marked.parse(text, { async: false }) as string
}

export function htmlToMarkdown(text: string): string {
  const turndownService = new TurndownService()
  return turndownService.turndown(text)
}
