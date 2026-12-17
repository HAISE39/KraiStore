import { Fragment, type ReactNode } from "react";
import { MessageCircle } from "lucide-react";

const INLINE_PATTERN =
  /(\*\*[^*\n]+\*\*|`[^`\n]+`|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s<>)]+)/g;
const LIST_ITEM_PATTERN = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/;
const ORDERED_ITEM_PATTERN = /^\s*\d+[.)]\s+/;
const HR_PATTERN = /^\s*([-*_])(?:\s*\1){2,}\s*$/;
const HEADING_PATTERN = /^\s*#{1,6}\s+(.*)$/;

function safeHref(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol === "http:" || url.protocol === "https:") return url.toString();
  } catch {
    // URL tidak valid; tampilkan sebagai teks biasa.
  }
  return null;
}

function isWhatsAppUrl(value: string): boolean {
  try {
    const host = new URL(value).hostname.replace(/^www\./, "");
    return host === "wa.me" || host === "whatsapp.com" || host.endsWith(".whatsapp.com");
  } catch {
    return false;
  }
}

function renderLink(label: string, href: string, key: string): ReactNode {
  const url = safeHref(href);
  if (!url) return <Fragment key={key}>{label}</Fragment>;
  return (
    <a
      key={key}
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-brand underline decoration-brand/40 underline-offset-2 transition hover:text-white"
    >
      {isWhatsAppUrl(url) ? (
        <MessageCircle size={12} className="mr-1 inline-block align-[-2px]" />
      ) : null}
      {label}
    </a>
  );
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const regex = new RegExp(INLINE_PATTERN.source, "g");
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));
    const token = match[0];
    const key = `${keyPrefix}-${match.index}`;

    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      nodes.push(
        <strong key={key} className="font-semibold text-white">
          {renderInline(token.slice(2, -2), key)}
        </strong>,
      );
    } else if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      nodes.push(
        <code key={key} className="rounded bg-white/10 px-1 py-0.5 text-[12px] text-white/90">
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("[")) {
      const link = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(token);
      nodes.push(link ? renderLink(link[1], link[2], key) : token);
    } else {
      const trimmed = token.replace(/[.,;:!?]+$/, "");
      const trailing = token.slice(trimmed.length);
      const label = isWhatsAppUrl(trimmed) ? "Chat via WhatsApp" : trimmed;
      nodes.push(renderLink(label, trimmed, key));
      if (trailing) nodes.push(trailing);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

export function HelperMessageText({ content }: { content: string }) {
  const lines = content.replace(/\r\n?/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (!line.trim()) {
      index += 1;
      continue;
    }

    const listMatch = LIST_ITEM_PATTERN.exec(line);
    if (listMatch) {
      const ordered = ORDERED_ITEM_PATTERN.test(line);
      const items: string[] = [];
      const startIndex = index;
      while (index < lines.length) {
        const current = LIST_ITEM_PATTERN.exec(lines[index]);
        if (!current || ORDERED_ITEM_PATTERN.test(lines[index]) !== ordered) break;
        items.push(current[1]);
        index += 1;
      }
      const ListTag = ordered ? "ol" : "ul";
      blocks.push(
        <ListTag
          key={`list-${startIndex}`}
          className={ordered ? "list-decimal space-y-1 pl-5" : "list-disc space-y-1 pl-5"}
        >
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item, `list-${startIndex}-${itemIndex}`)}</li>
          ))}
        </ListTag>,
      );
      continue;
    }

    if (HR_PATTERN.test(line)) {
      index += 1;
      continue;
    }

    const startIndex = index;
    const paragraphLines: string[] = [];
    while (index < lines.length) {
      const current = lines[index];
      if (!current.trim() || LIST_ITEM_PATTERN.test(current) || HR_PATTERN.test(current)) break;
      const heading = HEADING_PATTERN.exec(current);
      paragraphLines.push(heading ? heading[1] : current);
      index += 1;
    }
    blocks.push(
      <p key={`p-${startIndex}`} className="leading-relaxed">
        {paragraphLines.map((paragraphLine, lineIndex) => (
          <Fragment key={lineIndex}>
            {lineIndex > 0 ? <br /> : null}
            {renderInline(paragraphLine, `p-${startIndex}-${lineIndex}`)}
          </Fragment>
        ))}
      </p>,
    );
  }

  return <div className="space-y-2">{blocks}</div>;
}
