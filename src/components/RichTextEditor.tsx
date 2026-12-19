"use client";

import { useEffect, useRef, useState } from "react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [sourceMode, setSourceMode] = useState(false);

  // Sync external value changes (e.g., switching edited post) into contentEditable
  useEffect(() => {
    if (!editorRef.current || sourceMode) return;
    if (editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value, sourceMode]);

  const exec = (command: string, commandVal?: string) => {
    if (sourceMode) return;
    editorRef.current?.focus();
    document.execCommand(command, false, commandVal);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const insertLink = () => {
    const url = window.prompt("Enter link URL (https://...):");
    if (url) exec("createLink", url);
  };

  const insertImage = () => {
    const url = window.prompt("Enter image URL (https://...):");
    if (url) exec("insertImage", url);
  };

  return (
    <div className="rte-wrap">
      <div className="rte-toolbar" role="toolbar" aria-label="Rich text formatting">
        <button type="button" onClick={() => exec("formatBlock", "H2")} title="Heading 2">
          H2
        </button>
        <button type="button" onClick={() => exec("formatBlock", "H3")} title="Heading 3">
          H3
        </button>
        <button type="button" onClick={() => exec("formatBlock", "P")} title="Paragraph">
          P
        </button>
        <span className="rte-sep" />
        <button type="button" onClick={() => exec("bold")} title="Bold">
          <b>B</b>
        </button>
        <button type="button" onClick={() => exec("italic")} title="Italic">
          <i>I</i>
        </button>
        <button type="button" onClick={() => exec("underline")} title="Underline">
          <u>U</u>
        </button>
        <span className="rte-sep" />
        <button
          type="button"
          onClick={() => exec("insertUnorderedList")}
          title="Bullet list"
        >
          • List
        </button>
        <button
          type="button"
          onClick={() => exec("insertOrderedList")}
          title="Numbered list"
        >
          1. List
        </button>
        <button
          type="button"
          onClick={() => exec("formatBlock", "BLOCKQUOTE")}
          title="Quote"
        >
          “Quote”
        </button>
        <span className="rte-sep" />
        <button type="button" onClick={insertLink} title="Insert link">
          Link
        </button>
        <button type="button" onClick={insertImage} title="Insert image URL">
          Image
        </button>
        <button
          type="button"
          onClick={() => exec("removeFormat")}
          title="Clear formatting"
        >
          Clear
        </button>
        <button
          type="button"
          className={sourceMode ? "on" : undefined}
          style={{ marginLeft: "auto" }}
          onClick={() => setSourceMode((prev) => !prev)}
        >
          {sourceMode ? "Visual" : "HTML"}
        </button>
      </div>

      {sourceMode ? (
        <textarea
          className="fi rte-source"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="<p>Write article HTML...</p>"
        />
      ) : (
        <div
          ref={editorRef}
          className="rte-editor"
          contentEditable
          suppressContentEditableWarning
          onInput={() => {
            if (editorRef.current) onChange(editorRef.current.innerHTML);
          }}
        />
      )}
    </div>
  );
}
