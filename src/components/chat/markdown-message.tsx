"use client";

import React from "react";
import Link from "next/link";
import { isSafeExternalHref, isSafeInternalHref } from "@/components/chat/darwin-chat-config";

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches: [label](url), ***bolditalic***, **bold**, *italic*, `code`
  const pattern =
    /(\[([^\]]+)\]\(([^)\s]+)\)|\*\*\*([^*]+)\*\*\*|\*\*([^*]+)\*\*|\*([^*\n]+)\*|`([^`\n]+)`)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const key = `${keyPrefix}-${idx++}`;
    if (match[2] !== undefined && match[3] !== undefined) {
      const label = match[2];
      const href = match[3];
      if (isSafeInternalHref(href)) {
        nodes.push(
          <Link
            key={key}
            href={href}
            className="font-medium text-[#ed6507] underline decoration-[#ed6507]/40 underline-offset-2 hover:decoration-[#ed6507]"
          >
            {label}
          </Link>,
        );
      } else if (isSafeExternalHref(href)) {
        nodes.push(
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#ed6507] underline decoration-[#ed6507]/40 underline-offset-2 hover:decoration-[#ed6507]"
          >
            {label}
          </a>,
        );
      } else {
        nodes.push(label);
      }
    } else if (match[4] !== undefined) {
      nodes.push(
        <strong key={key} className="font-semibold italic text-neutral-900">
          {match[4]}
        </strong>,
      );
    } else if (match[5] !== undefined) {
      nodes.push(
        <strong key={key} className="font-semibold text-neutral-900">
          {match[5]}
        </strong>,
      );
    } else if (match[6] !== undefined) {
      nodes.push(
        <em key={key} className="italic text-neutral-800">
          {match[6]}
        </em>,
      );
    } else if (match[7] !== undefined) {
      nodes.push(
        <code
          key={key}
          className="rounded-md border border-neutral-200 bg-neutral-100 px-1.5 py-0.5 font-mono text-[0.82em] text-neutral-900"
        >
          {match[7]}
        </code>,
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function isTableSeparator(line: string): boolean {
  return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

/**
 * Safe, zero-dependency Markdown renderer for Darwin's chat messages.
 * Renders headings, bold/italic, inline code, fenced code blocks, lists,
 * blockquotes, horizontal rules, tables, and safe links.
 */
export function MarkdownMessage({ content }: { content: string }) {
  const lines = String(content || "").replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push(
        <div
          key={`b-${blockKey++}`}
          className="overflow-hidden rounded-xl border border-neutral-200 bg-neutral-950 text-neutral-100"
        >
          {lang && (
            <div className="border-b border-neutral-800 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
              {lang}
            </div>
          )}
          <pre className="overflow-x-auto p-3 text-xs leading-relaxed">
            <code>{codeLines.join("\n")}</code>
          </pre>
        </div>,
      );
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(<hr key={`b-${blockKey++}`} className="border-neutral-200" />);
      i += 1;
      continue;
    }

    // Heading (#, ##, ###, ####)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const key = `b-${blockKey++}`;
      const cls =
        level === 1
          ? "text-base font-bold tracking-tight text-neutral-950"
          : level === 2
            ? "text-[15px] font-bold tracking-tight text-neutral-900"
            : level === 3
              ? "text-sm font-semibold text-neutral-900"
              : "text-[13px] font-semibold text-neutral-800";
      blocks.push(
        <div key={key} className={cls}>
          {renderInline(text, key)}
        </div>,
      );
      i += 1;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      const key = `b-${blockKey++}`;
      blocks.push(
        <blockquote
          key={key}
          className="border-l-2 border-[#ed6507] bg-neutral-50 py-1.5 pl-3 pr-2 text-[13px] text-neutral-600"
        >
          {quoteLines.map((ql, qi) => (
            <p key={`${key}-${qi}`}>{renderInline(ql, `${key}-${qi}`)}</p>
          ))}
        </blockquote>,
      );
      continue;
    }

    // Markdown table
    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = splitTableRow(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].includes("|") && lines[i].trim() !== "") {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const key = `b-${blockKey++}`;
      blocks.push(
        <div key={key} className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full min-w-[320px] border-collapse text-left text-xs">
            <thead className="bg-neutral-50 text-neutral-700">
              <tr>
                {headers.map((h, hi) => (
                  <th
                    key={`${key}-h-${hi}`}
                    className="border-b border-neutral-200 px-3 py-2 font-semibold"
                  >
                    {renderInline(h, `${key}-h-${hi}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {rows.map((row, ri) => (
                <tr key={`${key}-r-${ri}`} className="bg-white">
                  {headers.map((_, ci) => (
                    <td key={`${key}-c-${ri}-${ci}`} className="px-3 py-2 text-neutral-700">
                      {renderInline(row[ci] ?? "", `${key}-c-${ri}-${ci}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*+]\s+/, ""));
        i += 1;
      }
      const key = `b-${blockKey++}`;
      blocks.push(
        <ul key={key} className="list-disc space-y-1 pl-5 text-sm text-neutral-700">
          {items.map((item, ii) => (
            <li key={`${key}-${ii}`} className="leading-relaxed">
              {renderInline(item, `${key}-${ii}`)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i += 1;
      }
      const key = `b-${blockKey++}`;
      blocks.push(
        <ol key={key} className="list-decimal space-y-1 pl-5 text-sm text-neutral-700">
          {items.map((item, ii) => (
            <li key={`${key}-${ii}`} className="leading-relaxed">
              {renderInline(item, `${key}-${ii}`)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    // Paragraph (collect consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("```") &&
      !/^(#{1,4})\s+/.test(lines[i].trim()) &&
      !/^[-*+]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith(">") &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    const key = `b-${blockKey++}`;
    blocks.push(
      <p key={key} className="leading-relaxed text-neutral-700">
        {paraLines.map((pl, pi) => (
          <React.Fragment key={`${key}-${pi}`}>
            {pi > 0 && <br />}
            {renderInline(pl, `${key}-${pi}`)}
          </React.Fragment>
        ))}
      </p>,
    );
  }

  return <div className="space-y-2.5 break-words text-sm">{blocks}</div>;
}
