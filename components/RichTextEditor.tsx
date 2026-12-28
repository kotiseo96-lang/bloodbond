import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Heading from "@tiptap/extension-heading";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { useEffect, useState } from "react";

import {
  Bold,
  Italic,
  Strikethrough,
  UnderlineIcon,
  Undo2,
  Redo2,
  List,
  ListOrdered,
  Link2,
  Unlink,
  ImageIcon,
  Loader2,
} from "lucide-react";
import { CONTENT_IMAGE_TYPES, checkContentImage, uploadContentImage } from "@/lib/upload-content-image";

interface Props {
  value: string;
  onChange: (value: string) => void;
  editable?: boolean;
  placeholder?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  editable = true,
}: Props) {
  const editor = useEditor({
    extensions: [
      // heading is handled separately below so we can restrict levels
      StarterKit.configure({ heading: false }),
      Heading.configure({ levels: [1, 2, 3] }),
      Underline,
      Link.configure({ openOnClick: false }),
      Image,
    ],
    content: value || "",
    editable,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  const [blockType, setBlockType] = useState<"0" | "1" | "2" | "3">("0");
  const [, forceUpdate] = useState({});

  // Which box is open under the toolbar, if any. "alt" changes the description of the selected image.
  const [insertMode, setInsertMode] = useState<"link" | "image" | "alt" | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [altText, setAltText] = useState("");
  const [insertError, setInsertError] = useState("");
  const [uploading, setUploading] = useState(false);

  // Keep external `value` changes (e.g. loading a page for edit) in sync
  useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML()) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [value, editor]);

  // Track which heading level (if any) the cursor is in, for the dropdown
  useEffect(() => {
    if (!editor) return;

    const syncBlockType = () => {
      if (editor.isActive("heading", { level: 1 })) setBlockType("1");
      else if (editor.isActive("heading", { level: 2 })) setBlockType("2");
      else if (editor.isActive("heading", { level: 3 })) setBlockType("3");
      else setBlockType("0");
    };

    syncBlockType();
    editor.on("selectionUpdate", syncBlockType);
    editor.on("update", syncBlockType);

    return () => {
      editor.off("selectionUpdate", syncBlockType);
      editor.off("update", syncBlockType);
    };
  }, [editor]);

  // Re-render toolbar so active-state highlighting (bold/italic/etc.) stays current
  useEffect(() => {
    if (!editor) return;

    const updateToolbar = () => forceUpdate({});
    // The alt text box belongs to the image it was opened for
    const closeAltText = () => setInsertMode((mode) => (mode === "alt" ? null : mode));

    editor.on("selectionUpdate", updateToolbar);
    editor.on("selectionUpdate", closeAltText);
    editor.on("transaction", updateToolbar);

    return () => {
      editor.off("selectionUpdate", updateToolbar);
      editor.off("selectionUpdate", closeAltText);
      editor.off("transaction", updateToolbar);
    };
  }, [editor]);

  if (!editor) return null;

  const toggleInsert = (mode: "link" | "image" | "alt") => {
    setUrl(mode === "link" ? editor.getAttributes("link").href || "" : "");
    setAltText(mode === "alt" ? editor.getAttributes("image").alt || "" : "");
    setFile(null);
    setInsertError("");
    setInsertMode(insertMode === mode ? null : mode);
  };

  const insertLink = () => {
    let href = url.trim();
    // "example.com" on its own would point to a page on this site
    if (href && !/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href)) href = `https://${href}`;
    if (!href || /\s/.test(href)) {
      setInsertError("Please enter a valid link.");
      return;
    }
    if (editor.state.selection.empty && !editor.isActive("link")) {
      editor
        .chain()
        .focus()
        .insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] })
        .run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    }
    setInsertMode(null);
  };

  // A new image goes in only once it has a description. Uploading waits until then too, so changing
  // your mind leaves no unused file behind.
  const insertImage = async () => {
    const alt = altText.trim();
    const link = url.trim();
    if (!file && !/^https:\/\/\S+$/.test(link)) {
      setInsertError("Choose an image, or paste an image link that starts with https://");
      return;
    }
    const problem = file ? checkContentImage(file) : "";
    if (problem) {
      setInsertError(problem);
      return;
    }
    if (!alt) {
      setInsertError("Please describe the image.");
      return;
    }

    setInsertError("");
    setUploading(true);
    try {
      const src = file ? await uploadContentImage(file) : link;
      editor.chain().insertContentAt(editor.state.selection.to, { type: "image", attrs: { src, alt } }).run();
      // An image at the very end stays selected, and typing would replace it
      if (editor.isActive("image")) {
        editor.commands.insertContentAt(editor.state.selection.to, { type: "paragraph" });
      }
      editor.commands.focus();
      setInsertMode(null);
    } catch (error) {
      console.error("Image upload error:", error);
      setInsertError("The image could not be uploaded. Please try again, or paste an image link instead.");
    } finally {
      setUploading(false);
    }
  };

  const saveAltText = () => {
    if (!altText.trim()) {
      setInsertError("Please describe the image.");
      return;
    }
    editor.chain().focus().updateAttributes("image", { alt: altText.trim() }).run();
    setInsertMode(null);
  };

  const submitInsert = () => {
    if (uploading) return;
    if (insertMode === "link") insertLink();
    else if (insertMode === "alt") saveAltText();
    else insertImage();
  };

  const submitOnEnter = (e: React.KeyboardEvent) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    submitInsert();
  };

  return (
    <div className="border rounded-lg overflow-hidden prose prose-neutral">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b p-2 bg-muted/30">
        {/* Undo / Redo */}
        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          className="p-2 hover:bg-muted rounded"
        >
          <Undo2 size={18} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          className="p-2 hover:bg-muted rounded"
        >
          <Redo2 size={18} />
        </button>

        <div className="w-px h-6 bg-border mx-1" />

        {/* Heading dropdown */}
        <select
          value={blockType}
          onChange={(e) => {
            const level = Number(e.target.value) as 0 | 1 | 2 | 3;
            if (level === 0) {
              editor.chain().focus().setParagraph().run();
              setBlockType("0");
            } else {
              editor
                .chain()
                .focus()
                .toggleHeading({ level: level as 1 | 2 | 3 })
                .run();
              setBlockType(String(level) as "1" | "2" | "3");
            }
          }}
          className="border rounded px-2 py-1 text-sm bg-background"
        >
          <option value="0">Paragraph</option>
          <option value="1">Heading 1</option>
          <option value="2">Heading 2</option>
          <option value="3">Heading 3</option>
        </select>

        <div className="w-px h-6 bg-border mx-1" />

        {/* Styling */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-2 rounded hover:bg-muted ${editor.isActive("bold") ? "bg-muted" : ""}`}
        >
          <Bold size={18} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-2 rounded hover:bg-muted ${editor.isActive("italic") ? "bg-muted" : ""}`}
        >
          <Italic size={18} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={`p-2 rounded hover:bg-muted ${editor.isActive("underline") ? "bg-muted" : ""}`}
        >
          <UnderlineIcon size={18} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={`p-2 rounded hover:bg-muted ${editor.isActive("strike") ? "bg-muted" : ""}`}
        >
          <Strikethrough size={18} />
        </button>

        <div className="w-px h-6 bg-border mx-1" />

        {/* Lists */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-2 rounded hover:bg-muted ${editor.isActive("bulletList") ? "bg-muted" : ""}`}
        >
          <List size={18} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-2 rounded hover:bg-muted ${editor.isActive("orderedList") ? "bg-muted" : ""}`}
        >
          <ListOrdered size={18} />
        </button>

        <div className="w-px h-6 bg-border mx-1" />

        {/* Link / Image */}
        <button
          type="button"
          title="Add link"
          disabled={uploading}
          onClick={() => toggleInsert("link")}
          className={`p-2 rounded hover:bg-muted ${editor.isActive("link") ? "bg-muted" : ""}`}
        >
          <Link2 size={18} />
        </button>
        {editor.isActive("link") && (
          <button
            type="button"
            title="Remove link"
            onClick={() => editor.chain().focus().extendMarkRange("link").unsetLink().run()}
            className="p-2 rounded hover:bg-muted"
          >
            <Unlink size={18} />
          </button>
        )}
        <button
          type="button"
          title="Add image"
          disabled={uploading}
          onClick={() => toggleInsert("image")}
          className="p-2 rounded hover:bg-muted"
        >
          <ImageIcon size={18} />
        </button>
        {editor.isActive("image") && (
          <button
            type="button"
            title="Change alt text"
            onClick={() => toggleInsert("alt")}
            className="px-2 py-1 text-sm rounded hover:bg-muted"
          >
            Alt text
          </button>
        )}
      </div>

      {insertMode && (
        <div className="flex flex-wrap items-center gap-2 border-b p-2 text-sm">
          {insertMode === "image" && (
            <input
              type="file"
              accept={CONTENT_IMAGE_TYPES}
              aria-label="Upload image"
              disabled={uploading}
              onChange={(e) => {
                setFile(e.target.files?.[0] ?? null);
                setInsertError("");
              }}
            />
          )}
          {insertMode !== "alt" && !file && (
            <input
              autoFocus={insertMode === "link"}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={submitOnEnter}
              disabled={uploading}
              aria-label={insertMode === "link" ? "Link address" : "Image link"}
              placeholder={insertMode === "link" ? "https://example.com" : "or paste an image link"}
              className="min-w-[200px] flex-1 rounded border bg-background px-2 py-1"
            />
          )}
          {insertMode !== "link" && (
            <input
              autoFocus={insertMode === "alt"}
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              onKeyDown={submitOnEnter}
              disabled={uploading}
              maxLength={250}
              aria-label="Image description (alt text)"
              placeholder="Describe the image (alt text)"
              className="min-w-[200px] flex-1 rounded border bg-background px-2 py-1"
            />
          )}
          <button
            type="button"
            disabled={uploading}
            onClick={submitInsert}
            className="rounded bg-primary px-3 py-1 text-primary-foreground disabled:opacity-50"
          >
            {insertMode === "link" ? "Add link" : insertMode === "alt" ? "Save alt text" : "Add image"}
          </button>
          {uploading && <Loader2 size={18} className="animate-spin" />}
          {insertError && <p className="w-full text-destructive">{insertError}</p>}
        </div>
      )}

      {/* Editor Area */}
      <div className="p-4 min-h-[200px] max-h-[400px] overflow-y-auto">
        <EditorContent editor={editor} className="tiptap" />
      </div>
    </div>
  );
}