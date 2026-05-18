"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import { useEffect } from "react";
import { EditorToolbar } from "@/components/editor/editor-toolbar";
import { cn } from "@/lib/utils/cn";

const AZURE_MAX_IMAGE_BYTES = 2 * 1024 * 1024;

type RichTextEditorProps = {
  id: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: string;
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function RichTextEditor({
  id,
  value,
  onChange,
  placeholder = "Descreva em detalhes…",
  minHeight = "180px",
}: RichTextEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Underline,
      Link.configure({ openOnClick: false }),
      Image.configure({
        allowBase64: true,
        inline: true,
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    editorProps: {
      attributes: {
        id,
        class: "tiptap-editor focus:outline-none px-4 py-3",
        style: `--editor-min-height: ${minHeight}`,
        "data-placeholder": placeholder,
      },
      handlePaste(view, event) {
        const items = event.clipboardData?.items;
        if (!items) return false;

        for (const item of items) {
          if (!item.type.startsWith("image/")) continue;

          const file = item.getAsFile();
          if (!file) continue;

          event.preventDefault();

          void (async () => {
            if (file.size > AZURE_MAX_IMAGE_BYTES) {
              window.alert(
                "Imagem muito grande. Use arquivos de até 2 MB para o Azure Boards.",
              );
              return;
            }

            const src = await readFileAsDataUrl(file);
            const { schema } = view.state;
            const node = schema.nodes.image?.create({ src });
            if (!node) return;

            const transaction = view.state.tr.replaceSelectionWith(node);
            view.dispatch(transaction);
          })();

          return true;
        }

        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    if (value !== current && value !== current.replace(/^<p><\/p>$/, "")) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [editor, value]);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-base-300/90 bg-base-100 shadow-sm",
        "transition-[border-color,box-shadow] focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15",
      )}
    >
      <EditorToolbar editor={editor} />
      <div style={{ minHeight }} className="border-t border-base-300/70">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
