"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link as LinkIcon,
  RemoveFormatting,
  Code,
  Eye,
  Edit3,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

/**
 * Converts plain text, inline-tagged text, or entity-escaped HTML tags
 * into clean, renderable block HTML for both the Visual Editor and Frontend display.
 */
export function toRenderableHtml(raw?: string | null): string {
  if (!raw) return "";
  let text = raw.trim();
  if (!text) return "";

  // 1. Unescape common entity-encoded HTML tags if they were accidentally escaped in contentEditable
  text = text.replace(
    /&lt;(\/?(?:strong|b|em|i|u|ul|ol|li|p|br|h[1-6]|a|span)(?:\s[^&]*)?)&gt;/gi,
    "<$1>"
  );

  // 2. Check if it already contains block-level HTML elements
  const hasBlockTags = /<\/?(?:ul|ol|li|p|div|h[1-6]|blockquote)\b[^>]*>/i.test(
    text
  );

  if (hasBlockTags) {
    return text;
  }

  // 3. Otherwise, split by newlines and wrap into clean <ul><li>...</li></ul> or <p>
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return "";
  if (lines.length === 1) {
    return `<p>${lines[0]}</p>`;
  }

  return `<ul>\n${lines.map((line) => `  <li>${line}</li>`).join("\n")}\n</ul>`;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write description and key responsibilities...",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"visual" | "html" | "preview">("visual");
  const isInternalChange = useRef(false);

  // Populate the contentEditable div whenever we enter "visual" mode
  // or when `value` is updated externally (e.g., clicking Edit on an Experience).
  useEffect(() => {
    if (mode !== "visual" || !editorRef.current) return;

    if (isInternalChange.current) {
      isInternalChange.current = false;
      return;
    }

    const formatted = toRenderableHtml(value);
    if (editorRef.current.innerHTML !== formatted) {
      editorRef.current.innerHTML = formatted;
    }
  }, [value, mode]);

  const handleVisualInput = () => {
    if (!editorRef.current) return;
    const rawHtml = editorRef.current.innerHTML;
    const plainText = editorRef.current.innerText.trim();

    const cleaned =
      plainText === "" &&
      (rawHtml === "<br>" || rawHtml === "<p><br></p>" || rawHtml === "<div><br></div>")
        ? ""
        : rawHtml;

    isInternalChange.current = true;
    onChange(cleaned);
  };

  const execCommand = (command: string, arg?: string) => {
    if (mode !== "visual") {
      setMode("visual");
      setTimeout(() => {
        if (!editorRef.current) return;
        editorRef.current.focus();
        document.execCommand(command, false, arg);
        handleVisualInput();
      }, 20);
      return;
    }

    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, arg);
    handleVisualInput();
  };

  const handleAddLink = () => {
    const url = window.prompt("Enter link URL (https://...):", "https://");
    if (url && url.trim() && url.trim() !== "https://") {
      execCommand("createLink", url.trim());
    }
  };

  const switchMode = (nextMode: "visual" | "html" | "preview") => {
    if (nextMode === "html" && value && !/<\/?(?:ul|ol|li|p|div)\b/i.test(value)) {
      // Normalize to clean HTML when opening the HTML code view
      onChange(toRenderableHtml(value));
    } else if (nextMode === "visual") {
      // Ensure any raw HTML edits are unescaped and ready for visual editing
      isInternalChange.current = false;
    }
    setMode(nextMode);
  };

  const renderedPreviewHtml = toRenderableHtml(value);
  const isEmpty = !value || !value.replace(/<[^>]*>/g, "").trim();

  return (
    <div className="rounded-2xl border border-input bg-background overflow-hidden focus-within:ring-2 focus-within:ring-primary/40 focus-within:border-primary transition-all">
      {/* ── Top Toolbar ── */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-border/60 bg-muted/40">
        {/* Formatting Buttons */}
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execCommand("bold");
            }}
            disabled={mode !== "visual"}
            title="Bold (Select text first or click to type bold)"
            className="h-8 px-2.5 rounded-lg hover:bg-background hover:shadow-2xs text-foreground disabled:opacity-35 inline-flex items-center justify-center transition-all"
          >
            <Bold size={15} />
          </button>

          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execCommand("italic");
            }}
            disabled={mode !== "visual"}
            title="Italic"
            className="h-8 px-2.5 rounded-lg hover:bg-background hover:shadow-2xs text-foreground disabled:opacity-35 inline-flex items-center justify-center transition-all"
          >
            <Italic size={15} />
          </button>

          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execCommand("underline");
            }}
            disabled={mode !== "visual"}
            title="Underline"
            className="h-8 px-2.5 rounded-lg hover:bg-background hover:shadow-2xs text-foreground disabled:opacity-35 inline-flex items-center justify-center transition-all"
          >
            <Underline size={15} />
          </button>

          <div className="w-px h-5 bg-border mx-1" />

          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execCommand("insertUnorderedList");
            }}
            disabled={mode !== "visual"}
            title="Bullet List"
            className="h-8 px-2.5 rounded-lg hover:bg-background hover:shadow-2xs text-foreground disabled:opacity-35 inline-flex items-center gap-1.5 text-xs font-medium transition-all"
          >
            <List size={15} />
            <span>Bullet List</span>
          </button>

          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execCommand("insertOrderedList");
            }}
            disabled={mode !== "visual"}
            title="Numbered List"
            className="h-8 px-2.5 rounded-lg hover:bg-background hover:shadow-2xs text-foreground disabled:opacity-35 inline-flex items-center gap-1.5 text-xs font-medium transition-all"
          >
            <ListOrdered size={15} />
            <span>Numbered List</span>
          </button>

          <div className="w-px h-5 bg-border mx-1" />

          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              handleAddLink();
            }}
            disabled={mode !== "visual"}
            title="Insert Link"
            className="h-8 px-2.5 rounded-lg hover:bg-background hover:shadow-2xs text-foreground disabled:opacity-35 inline-flex items-center justify-center transition-all"
          >
            <LinkIcon size={15} />
          </button>

          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execCommand("removeFormat");
            }}
            disabled={mode !== "visual"}
            title="Clear Formatting"
            className="h-8 px-2.5 rounded-lg hover:bg-background hover:shadow-2xs text-muted-foreground hover:text-foreground disabled:opacity-35 inline-flex items-center justify-center transition-all"
          >
            <RemoveFormatting size={15} />
          </button>
        </div>

        {/* Mode Switcher Tabs: Visual | Preview | HTML */}
        <div className="flex items-center bg-muted p-0.5 rounded-xl border border-border/60">
          <button
            type="button"
            onClick={() => switchMode("visual")}
            className={`h-7 px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
              mode === "visual"
                ? "bg-background text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Edit3 size={13} />
            Visual
          </button>

          <button
            type="button"
            onClick={() => switchMode("preview")}
            className={`h-7 px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
              mode === "preview"
                ? "bg-background text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Eye size={13} />
            Preview
          </button>

          <button
            type="button"
            onClick={() => switchMode("html")}
            className={`h-7 px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
              mode === "html"
                ? "bg-background text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Code size={13} />
            HTML
          </button>
        </div>
      </div>

      {/* ── Editor / Preview Surface ── */}
      {mode === "visual" && (
        <div className="relative">
          {isEmpty && (
            <div className="pointer-events-none absolute top-4 left-4 text-sm text-muted-foreground/50 select-none">
              {placeholder}
            </div>
          )}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={handleVisualInput}
            onBlur={handleVisualInput}
            className="min-h-44 max-h-96 overflow-y-auto p-4 text-sm sm:text-base text-foreground leading-relaxed focus:outline-none space-y-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-1.5 [&_li]:leading-relaxed [&_p]:mb-2 [&_a]:text-primary [&_a]:underline [&_strong]:font-bold [&_b]:font-bold [&_em]:italic [&_i]:italic"
          />
        </div>
      )}

      {mode === "preview" && (
        <div className="min-h-44 p-4 bg-muted/15 text-sm sm:text-base text-muted-foreground leading-relaxed space-y-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-2 [&_li]:leading-relaxed [&_strong]:text-foreground [&_strong]:font-bold [&_b]:text-foreground [&_b]:font-bold [&_em]:italic [&_i]:italic [&_a]:text-primary [&_a]:underline">
          {renderedPreviewHtml ? (
            <div dangerouslySetInnerHTML={{ __html: renderedPreviewHtml }} />
          ) : (
            <p className="italic text-muted-foreground/50">
              No description entered yet. Switch to Visual or HTML to add content.
            </p>
          )}
        </div>
      )}

      {mode === "html" && (
        <textarea
          rows={7}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="<ul>&#10;  <li>Write or paste HTML here...</li>&#10;</ul>"
          className="w-full min-h-44 p-4 bg-background text-sm font-mono text-foreground focus:outline-none resize-y leading-relaxed"
        />
      )}
    </div>
  );
}
