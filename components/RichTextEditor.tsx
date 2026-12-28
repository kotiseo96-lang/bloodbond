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
import { uploadToCloudinary } from "@/utils/cloudinary";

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

  // Which address box is open under the toolbar, if any
  const [insertMode, setInsertMode] = useState<"link" | "image" | null>(null);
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

    editor.on("selectionUpdate", updateToolbar);
    editor.on("transaction", updateToolbar);

    return () => {
      editor.off("selectionUpdate", updateToolbar);
      editor.off("transaction", updateToolbar);
    };
  }, [editor]);

  if (!editor) return null;

  const toggleInsert = (mode: "link" | "image") => {
    setUrl(mode === "link" ? editor.getAttributes("link").href || "" : "");
    setAltText("");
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

  const insertImage = (src: string) => {
    if (!/^https:\/\/\S+$/.test(src)) {
      setInsertError("The image link must start with https://");
      return;
    }
    editor.chain().focus().setImage({ src, alt: altText.trim() }).run();
    setInsertMode(null);
  };

  const uploadImage = async (file: File | undefined) => {
    if (!file) return;
    setInsertError("");
    setUploading(true);
    try {
      insertImage(await uploadToCloudinary(file));
    } catch (error) {
      console.error("Image upload error:", error);
      setInsertError("The image could not be uploaded. You can paste an image link instead.");
    } finally {
      setUploading(false);
    }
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
          onClick={() => toggleInsert("image")}
          className="p-2 rounded hover:bg-muted"
        >
          <ImageIcon size={18} />
        </button>
      </div>

      {insertMode && (
        <div className="flex flex-wrap items-center gap-2 border-b p-2 text-sm">
          <input
            autoFocus
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              if (insertMode === "link") insertLink();
              else insertImage(url.trim());
            }}
            aria-label={insertMode === "link" ? "Link address" : "Image link"}
            placeholder={insertMode === "link" ? "https://example.com" : "https://example.com/image.jpg"}
            className="min-w-[200px] flex-1 rounded border bg-background px-2 py-1"
          />
          {insertMode === "image" && (
            <input
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              aria-label="Image description"
              placeholder="Describe the image"
              className="min-w-[160px] flex-1 rounded border bg-background px-2 py-1"
            />
          )}
          <button
            type="button"
            disabled={uploading}
            onClick={() => (insertMode === "link" ? insertLink() : insertImage(url.trim()))}
            className="rounded bg-primary px-3 py-1 text-primary-foreground disabled:opacity-50"
          >
            {insertMode === "link" ? "Add link" : "Add image"}
          </button>
          {insertMode === "image" && (
            <input
              type="file"
              accept="image/*"
              aria-label="Upload image"
              disabled={uploading}
              onChange={(e) => {
                uploadImage(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          )}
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