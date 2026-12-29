"use client"

import React, { useState } from 'react'
import Link from 'next/link'
import { Check, Copy } from 'lucide-react'

function stripDecorativeLeadingEmoji(text: string): string {
  return text
    .replace(/^[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F\u200D\u2600-\u27BF\s]+/gu, '')
    .trim()
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/<\/?kbd>/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function slugifyHeading(text: string): string {
  const cleaned = stripDecorativeLeadingEmoji(stripInlineMarkdown(text))
    .toLowerCase()
    .replace(/[`~!@#$%^&*()+=\[\]{}|\\;:'",.<>/?《》「」【】（）()：；，。、？！·—–]+/g, ' ')
    .trim()
    .replace(/\s+/g, '-')
  return cleaned || 'section'
}

function formatSimpleLatex(expr: string): string {
  return expr
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\gamma/g, 'γ')
    .replace(/\\delta/g, 'δ')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\mu/g, 'μ')
    .replace(/\\Omega/g, 'Ω')
    .replace(/\\pi/g, 'π')
    .replace(/\\times/g, '×')
    .replace(/\\pm/g, '±')
    .replace(/\\leq/g, '≤')
    .replace(/\\geq/g, '≥')
    .replace(/\\mathrm\{([^}]+)\}/g, '$1')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\_\{([^}]+)\}/g, '_$1')
    .replace(/\^\{([^}]+)\}/g, '^$1')
    .trim()
}

function renderInline(text: string, depth = 0): React.ReactNode[] {
  if (depth > 6) return [text]
  const nodes: React.ReactNode[] = []
  const tokenRegex =
    /(`[^`]+`|\*\*[^*]+\*\*|<kbd>[^<]+<\/kbd>|\$[^$\n]+\$|\[[^\]]+\]\((?:https?:\/\/|\/|#)[^\s)]+\))/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  let key = 0

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }
    const token = match[0]
    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key++}
          className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.84em] text-foreground break-words"
        >
          {token.slice(1, -1)}
        </code>
      )
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key++} className="font-semibold text-foreground">
          {renderInline(token.slice(2, -2), depth + 1)}
        </strong>
      )
    } else if (token.startsWith('<kbd>') && token.endsWith('</kbd>')) {
      nodes.push(
        <kbd
          key={key++}
          className="inline-flex items-center rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[0.78em] font-medium text-foreground shadow-2xs"
        >
          {token.slice(5, -6)}
        </kbd>
      )
    } else if (token.startsWith('$') && token.endsWith('$')) {
      nodes.push(
        <code
          key={key++}
          className="rounded bg-muted/70 px-1 py-0.5 font-mono text-[0.86em] text-foreground"
        >
          {formatSimpleLatex(token.slice(1, -1))}
        </code>
      )
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(((?:https?:\/\/|\/|#)[^\s)]+)\)$/.exec(token)
      if (linkMatch) {
        const label = linkMatch[1]
        const href = linkMatch[2]
        const isExternal = /^https?:\/\//.test(href)
        const isRawStaticAsset =
          href.startsWith('/schemas/') ||
          href.endsWith('.json') ||
          href.endsWith('.txt') ||
          href.endsWith('.md') ||
          href.endsWith('.ts') ||
          href.endsWith('.zip')

        if (isExternal || isRawStaticAsset) {
          nodes.push(
            <a
              key={key++}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
            >
              {renderInline(label, depth + 1)}
            </a>
          )
        } else if (href.startsWith('#')) {
          nodes.push(
            <a
              key={key++}
              href={href}
              className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
            >
              {renderInline(label, depth + 1)}
            </a>
          )
        } else {
          nodes.push(
            <Link
              key={key++}
              href={href}
              className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
            >
              {renderInline(label, depth + 1)}
            </Link>
          )
        }
      } else {
        nodes.push(token)
      }
    }
    lastIndex = match.index + token.length
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }

  return nodes
}

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // Ignore clipboard permission errors
    }
  }

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-border bg-muted/40">
      <div className="flex items-center justify-between border-b border-border/70 px-3.5 py-1.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          {lang || 'text'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
          aria-label="复制代码"
        >
          {copied ? (
            <>
              <Check className="size-3" />
              <span>已复制</span>
            </>
          ) : (
            <>
              <Copy className="size-3" />
              <span>复制</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 font-mono text-[12.5px] leading-relaxed text-foreground">
        <code>{code}</code>
      </pre>
    </div>
  )
}

function splitTableCells(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '')
  return trimmed.split('|').map((cell) => cell.trim())
}

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim()
  if (!trimmed.includes('|')) return false
  const cells = splitTableCells(trimmed)
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c))
}

function parseTableAlignments(line: string): Array<'left' | 'center' | 'right'> {
  return splitTableCells(line).map((cell) => {
    if (cell.startsWith(':') && cell.endsWith(':')) return 'center'
    if (cell.endsWith(':')) return 'right'
    return 'left'
  })
}

const ALERT_LABELS: Record<string, string> = {
  NOTE: '说明',
  TIP: '提示',
  IMPORTANT: '重要',
  WARNING: '注意',
  CAUTION: '警示',
}

interface MarkdownContentProps {
  content: string
  skipLeadingH1?: boolean
  stripHeadingEmoji?: boolean
}

export function MarkdownContent({
  content,
  skipLeadingH1 = true,
  stripHeadingEmoji = false,
}: MarkdownContentProps) {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  const blocks: React.ReactNode[] = []
  const seenHeadingIds = new Map<string, number>()
  let i = 0
  let key = 0

  const nextHeadingId = (rawText: string) => {
    const base = slugifyHeading(rawText)
    const count = (seenHeadingIds.get(base) || 0) + 1
    seenHeadingIds.set(base, count)
    return count === 1 ? base : `${base}-${count}`
  }

  while (i < lines.length) {
    const raw = lines[i]
    const trimmed = raw.trim()

    if (!trimmed) {
      i += 1
      continue
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(<hr key={key++} className="my-7 border-border/70" />)
      i += 1
      continue
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim()
      const codeLines: string[] = []
      i += 1
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i += 1
      }
      if (i < lines.length) i += 1
      blocks.push(<CodeBlock key={key++} lang={lang} code={codeLines.join('\n')} />)
      continue
    }

    // Blockquote & GitHub Alerts
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''))
        i += 1
      }
      let alertKind: string | null = null
      if (quoteLines.length > 0) {
        const alertMatch = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]$/i.exec(
          quoteLines[0].trim()
        )
        if (alertMatch) {
          alertKind = alertMatch[1].toUpperCase()
          quoteLines.shift()
        }
      }
      const paragraphs: string[] = []
      let current: string[] = []
      for (const ql of quoteLines) {
        if (!ql.trim()) {
          if (current.length > 0) {
            paragraphs.push(current.join(' '))
            current = []
          }
        } else {
          current.push(ql.trim())
        }
      }
      if (current.length > 0) paragraphs.push(current.join(' '))

      blocks.push(
        <blockquote
          key={key++}
          className="my-4 rounded-xl border border-border/80 bg-muted/35 px-4 py-3 text-[13.5px] leading-relaxed text-muted-foreground"
        >
          {alertKind ? (
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-foreground">
              {ALERT_LABELS[alertKind] || alertKind}
            </div>
          ) : null}
          <div className="space-y-1.5">
            {paragraphs.map((p, idx) => (
              <p key={idx}>{renderInline(p)}</p>
            ))}
          </div>
        </blockquote>
      )
      continue
    }

    // GFM Table
    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparatorLine(lines[i + 1])
    ) {
      const headers = splitTableCells(trimmed)
      const alignments = parseTableAlignments(lines[i + 1])
      i += 2
      const rows: string[][] = []
      while (
        i < lines.length &&
        lines[i].trim() !== '' &&
        lines[i].trim().includes('|')
      ) {
        rows.push(splitTableCells(lines[i]))
        i += 1
      }
      blocks.push(
        <div
          key={key++}
          className="my-5 overflow-hidden rounded-xl border border-border/80 bg-background"
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-border/80 bg-muted/40">
                  {headers.map((h, colIdx) => {
                    const align = alignments[colIdx] || 'left'
                    return (
                      <th
                        key={colIdx}
                        className={`px-3.5 py-2.5 font-semibold text-foreground ${
                          align === 'center'
                            ? 'text-center'
                            : align === 'right'
                              ? 'text-right'
                              : 'text-left'
                        }`}
                      >
                        {renderInline(h)}
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {rows.map((row, rowIdx) => (
                  <tr key={rowIdx} className="hover:bg-muted/20 transition-colors">
                    {headers.map((_, colIdx) => {
                      const align = alignments[colIdx] || 'left'
                      const cell = row[colIdx] || ''
                      return (
                        <td
                          key={colIdx}
                          className={`px-3.5 py-2.5 align-top leading-relaxed text-muted-foreground ${
                            align === 'center'
                              ? 'text-center'
                              : align === 'right'
                                ? 'text-right'
                                : 'text-left'
                          }`}
                        >
                          {renderInline(cell)}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )
      continue
    }

    // Headings
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed)
    if (headingMatch) {
      const level = headingMatch[1].length
      const rawHeadingText = headingMatch[2]
      const displayHeadingText = stripHeadingEmoji
        ? stripDecorativeLeadingEmoji(rawHeadingText) || rawHeadingText
        : rawHeadingText

      if (level === 1 && skipLeadingH1 && blocks.length === 0) {
        i += 1
        continue
      }

      const id = level === 2 || level === 3 ? nextHeadingId(rawHeadingText) : undefined

      if (level === 1) {
        blocks.push(
          <h2
            key={key++}
            className="mt-8 mb-3 text-xl font-semibold tracking-tight text-foreground"
          >
            {renderInline(displayHeadingText)}
          </h2>
        )
      } else if (level === 2) {
        blocks.push(
          <h2
            key={key++}
            id={id}
            className="mt-8 mb-3 scroll-mt-24 text-[18px] font-semibold tracking-tight text-foreground"
          >
            {renderInline(displayHeadingText)}
          </h2>
        )
      } else if (level === 3) {
        blocks.push(
          <h3
            key={key++}
            id={id}
            className="mt-6 mb-2 scroll-mt-24 text-[15.5px] font-semibold tracking-tight text-foreground"
          >
            {renderInline(displayHeadingText)}
          </h3>
        )
      } else {
        blocks.push(
          <h4 key={key++} className="mt-4 mb-1.5 text-sm font-semibold text-foreground">
            {renderInline(displayHeadingText)}
          </h4>
        )
      }
      i += 1
      continue
    }

    // Unordered list (supports indented continuation lines & nested sub-items)
    if (/^[-*+]\s+/.test(trimmed)) {
      const baseIndent = raw.length - raw.trimStart().length
      const items: { text: string; subItems: string[] }[] = []
      while (i < lines.length) {
        const line = lines[i]
        const t = line.trim()
        if (!t) break
        const indent = line.length - line.trimStart().length
        if (indent > baseIndent && /^[-*+]\s+/.test(t) && items.length > 0) {
          items[items.length - 1].subItems.push(t.replace(/^[-*+]\s+/, ''))
          i += 1
        } else if (indent <= baseIndent && /^[-*+]\s+/.test(t)) {
          items.push({ text: t.replace(/^[-*+]\s+/, ''), subItems: [] })
          i += 1
        } else if (
          indent > baseIndent &&
          items.length > 0 &&
          !t.startsWith('#') &&
          !t.startsWith('```') &&
          !t.startsWith('>') &&
          !/^(-{3,}|\*{3,}|_{3,})$/.test(t)
        ) {
          const last = items[items.length - 1]
          if (last.subItems.length > 0) {
            last.subItems[last.subItems.length - 1] += ` ${t}`
          } else {
            last.text += ` ${t}`
          }
          i += 1
        } else {
          break
        }
      }
      if (items.length === 0) {
        i += 1
        continue
      }
      blocks.push(
        <ul
          key={key++}
          className="my-3.5 space-y-2 pl-5 list-disc text-[14.5px] leading-relaxed text-muted-foreground"
        >
          {items.map((item, idx) => (
            <li key={idx} className="pl-0.5">
              <div>{renderInline(item.text)}</div>
              {item.subItems.length > 0 ? (
                <ul className="mt-1.5 space-y-1.5 pl-4 list-[circle] text-[14px]">
                  {item.subItems.map((sub, subIdx) => (
                    <li key={subIdx}>{renderInline(sub)}</li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      )
      continue
    }

    // Ordered list (supports indented continuation lines & nested bullet sub-items)
    if (/^\d+\.\s+/.test(trimmed)) {
      const baseIndent = raw.length - raw.trimStart().length
      const items: { text: string; subItems: string[] }[] = []
      while (i < lines.length) {
        const line = lines[i]
        const t = line.trim()
        if (!t) break
        const indent = line.length - line.trimStart().length
        if (indent > baseIndent && /^[-*+]\s+/.test(t) && items.length > 0) {
          items[items.length - 1].subItems.push(t.replace(/^[-*+]\s+/, ''))
          i += 1
        } else if (indent <= baseIndent && /^\d+\.\s+/.test(t)) {
          items.push({ text: t.replace(/^\d+\.\s+/, ''), subItems: [] })
          i += 1
        } else if (
          indent > baseIndent &&
          items.length > 0 &&
          !t.startsWith('#') &&
          !t.startsWith('```') &&
          !t.startsWith('>') &&
          !/^(-{3,}|\*{3,}|_{3,})$/.test(t)
        ) {
          const last = items[items.length - 1]
          if (last.subItems.length > 0) {
            last.subItems[last.subItems.length - 1] += ` ${t}`
          } else {
            last.text += ` ${t}`
          }
          i += 1
        } else {
          break
        }
      }
      if (items.length === 0) {
        i += 1
        continue
      }
      blocks.push(
        <ol
          key={key++}
          className="my-3.5 space-y-2 pl-5 list-decimal text-[14.5px] leading-relaxed text-muted-foreground"
        >
          {items.map((item, idx) => (
            <li key={idx} className="pl-0.5">
              <div>{renderInline(item.text)}</div>
              {item.subItems.length > 0 ? (
                <ul className="mt-1.5 space-y-1.5 pl-4 list-disc text-[14px]">
                  {item.subItems.map((sub, subIdx) => (
                    <li key={subIdx}>{renderInline(sub)}</li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ol>
      )
      continue
    }

    // Paragraph (coalesce contiguous plain lines)
    const paraLines: string[] = [trimmed]
    i += 1
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('>') &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim()) &&
      !/^[-*+]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !(lines[i].trim().includes('|') && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1]))
    ) {
      paraLines.push(lines[i].trim())
      i += 1
    }
    blocks.push(
      <p key={key++} className="my-3.5 text-[14.5px] leading-7 text-muted-foreground">
        {renderInline(paraLines.join(' '))}
      </p>
    )
  }

  return <div className="min-w-0">{blocks}</div>
}
