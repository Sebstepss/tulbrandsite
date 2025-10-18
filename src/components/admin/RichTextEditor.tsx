'use client';

import { useState, useRef, useEffect, forwardRef } from 'react';
import {
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
  ListBulletIcon,
  NumberedListIcon,
  LinkIcon,
  PhotoIcon,
  CodeBracketIcon,
  ChatBubbleLeftRightIcon,
  EyeIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

// Componente ContentEditable seguro para React
interface ContentEditableDivProps {
  content: string;
  onChange: (content: string) => void;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
}

const ContentEditableDiv = forwardRef<HTMLDivElement, ContentEditableDivProps>(
  ({ content, onChange, onKeyDown, placeholder, className, style }, ref) => {
    const divRef = useRef<HTMLDivElement>(null);
    const actualRef = (ref as React.RefObject<HTMLDivElement>) || divRef;

    useEffect(() => {
      if (actualRef.current && actualRef.current.innerHTML !== content) {
        // Guardar la posición del cursor
        const selection = window.getSelection();
        const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
        const isNodeInEditor = range && actualRef.current.contains(range.commonAncestorContainer);

        // Actualizar contenido
        actualRef.current.innerHTML = content;

        // Restaurar posición del cursor si es posible
        if (isNodeInEditor && range) {
          try {
            selection?.removeAllRanges();
            selection?.addRange(range);
          } catch (e) {
            // Si falla, poner cursor al final
            const newRange = document.createRange();
            newRange.selectNodeContents(actualRef.current);
            newRange.collapse(false);
            selection?.removeAllRanges();
            selection?.addRange(newRange);
          }
        }
      }
    }, [content, actualRef]);

    const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
      onChange(e.currentTarget.innerHTML);
    };

    const handlePaste = (e: React.ClipboardEvent) => {
      e.preventDefault();
      const text = e.clipboardData.getData('text/html') || e.clipboardData.getData('text/plain');
      document.execCommand('insertHTML', false, text);
      setTimeout(() => {
        if (actualRef.current) {
          onChange(actualRef.current.innerHTML);
        }
      }, 0);
    };

    return (
      <div
        ref={actualRef}
        contentEditable
        onInput={handleInput}
        onKeyDown={onKeyDown}
        onPaste={handlePaste}
        className={className}
        style={style}
        suppressContentEditableWarning={true}
        data-placeholder={placeholder}
      />
    );
  }
);

ContentEditableDiv.displayName = 'ContentEditableDiv';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  onImageInsert?: () => void;
  placeholder?: string;
  className?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  onImageInsert,
  placeholder = "Escribe tu contenido aquí...",
  className = ""
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  const [editorMode, setEditorMode] = useState<'visual' | 'html'>('visual');
  const [visualContent, setVisualContent] = useState(value);

  // Sincronizar contenido visual con el prop value
  useEffect(() => {
    setVisualContent(value);
  }, [value]);

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    if (editorMode === 'visual') {
      const content = e.currentTarget.innerHTML;
      setVisualContent(content);
      onChange(content);
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const textarea = e.currentTarget;
    const { selectionStart, selectionEnd } = textarea;

    // Tab para indentación
    if (e.key === 'Tab') {
      e.preventDefault();
      const newValue = value.substring(0, selectionStart) + '  ' + value.substring(selectionEnd);
      onChange(newValue);

      // Reposicionar cursor
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = selectionStart + 2;
      }, 0);
    }

    // Enter para auto-indentación
    if (e.key === 'Enter') {
      const lines = value.substring(0, selectionStart).split('\n');
      const currentLine = lines[lines.length - 1];
      const indentMatch = currentLine.match(/^(\s*)/);
      const indent = indentMatch ? indentMatch[1] : '';

      // Agregar indentación extra si la línea anterior abre una etiqueta
      const extraIndent = currentLine.match(/<[^>]*[^/]>$/) ? '  ' : '';

      e.preventDefault();
      const newValue = value.substring(0, selectionStart) + '\n' + indent + extraIndent + value.substring(selectionEnd);
      onChange(newValue);

      // Reposicionar cursor
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = selectionStart + 1 + indent.length + extraIndent.length;
      }, 0);
    }
  };

  const toggleEditorMode = () => {
    const newMode = editorMode === 'visual' ? 'html' : 'visual';
    setEditorMode(newMode);

    // Pequeño delay para permitir que React termine de renderizar
    setTimeout(() => {
      if (newMode === 'visual' && editorRef.current) {
        editorRef.current.focus();
      } else if (newMode === 'html' && textareaRef.current) {
        textareaRef.current.focus();
      }
    }, 10);
  };

  const insertHTMLSnippet = (snippet: string) => {
    if (textareaRef.current) {
      const textarea = textareaRef.current;
      const { selectionStart, selectionEnd } = textarea;
      const newValue = value.substring(0, selectionStart) + snippet + value.substring(selectionEnd);
      onChange(newValue);

      // Reposicionar cursor dentro del snippet
      setTimeout(() => {
        const cursorPos = snippet.includes('></')
          ? selectionStart + snippet.indexOf('></') + 1
          : selectionStart + snippet.length;
        textarea.selectionStart = textarea.selectionEnd = cursorPos;
        textarea.focus();
      }, 0);
    }
  };

  const execCommand = (command: string, value?: string) => {
    if (editorRef.current) {
      document.execCommand(command, false, value);
      editorRef.current.focus();
      // Actualizar contenido después del comando
      const content = editorRef.current.innerHTML;
      setVisualContent(content);
      onChange(content);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Handle shortcuts
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 'b':
          e.preventDefault();
          execCommand('bold');
          break;
        case 'i':
          e.preventDefault();
          execCommand('italic');
          break;
        case 'u':
          e.preventDefault();
          execCommand('underline');
          break;
      }
    }
  };

  const handleLinkInsert = () => {
    if (linkUrl && linkText) {
      const linkHtml = `<a href="${linkUrl}" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:text-blue-800 hover:underline font-medium">${linkText}</a>`;
      execCommand('insertHTML', linkHtml);
      setLinkUrl('');
      setLinkText('');
      setIsLinkDialogOpen(false);
    }
  };

  const insertHeading = (level: number) => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const selectedText = range.toString() || `Encabezado ${level}`;

      let headingClasses = '';
      switch (level) {
        case 1:
          headingClasses = 'text-3xl font-bold text-gray-900 mt-8 mb-6';
          break;
        case 2:
          headingClasses = 'text-2xl font-bold text-gray-900 mt-8 mb-4';
          break;
        case 3:
          headingClasses = 'text-xl font-semibold text-gray-800 mt-6 mb-3';
          break;
        default:
          headingClasses = 'text-lg font-medium text-gray-800 mt-4 mb-2';
      }

      const headingHtml = `<h${level} class="${headingClasses}">${selectedText}</h${level}>`;
      execCommand('insertHTML', headingHtml);
    }
  };

  const insertBlockquote = () => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const selectedText = range.toString() || 'Texto de cita';
      const quoteHtml = `<blockquote class="border-l-4 border-blue-500 pl-4 py-2 my-6 bg-gray-50 italic text-gray-700">${selectedText}</blockquote>`;
      execCommand('insertHTML', quoteHtml);
    }
  };

  const insertCodeBlock = () => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const selectedText = range.toString() || 'código aquí';
      const codeHtml = `<pre class="bg-gray-900 text-green-400 p-4 rounded-lg my-6 overflow-x-auto"><code class="text-sm">${selectedText}</code></pre>`;
      execCommand('insertHTML', codeHtml);
    }
  };

  return (
    <div className={`border border-gray-300 rounded-lg overflow-hidden ${className}`}>
      {/* Toolbar */}
      <div className="bg-gray-50 border-b border-gray-300 p-3">
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <div className="flex flex-wrap items-center gap-2">
          {/* Headings */}
          <div className="flex items-center gap-1 border-r border-gray-300 pr-2 mr-2">
            <select
              onChange={(e) => {
                const level = parseInt(e.target.value);
                if (level > 0) insertHeading(level);
                e.target.value = '';
              }}
              className="text-sm px-2 py-1 border border-gray-200 rounded hover:bg-gray-100 focus:outline-none"
              defaultValue=""
            >
              <option value="">Encabezado</option>
              <option value="1">H1</option>
              <option value="2">H2</option>
              <option value="3">H3</option>
            </select>
          </div>

          {/* Basic formatting */}
          <div className="flex items-center gap-1 border-r border-gray-300 pr-2 mr-2">
            <button
              type="button"
              onClick={() => execCommand('bold')}
              className="p-2 rounded hover:bg-gray-200 transition-colors"
              title="Negrita (Ctrl+B)"
            >
              <BoldIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => execCommand('italic')}
              className="p-2 rounded hover:bg-gray-200 transition-colors"
              title="Cursiva (Ctrl+I)"
            >
              <ItalicIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => execCommand('underline')}
              className="p-2 rounded hover:bg-gray-200 transition-colors"
              title="Subrayado (Ctrl+U)"
            >
              <UnderlineIcon className="w-4 h-4" />
            </button>
          </div>

          {/* Lists */}
          <div className="flex items-center gap-1 border-r border-gray-300 pr-2 mr-2">
            <button
              type="button"
              onClick={() => execCommand('insertUnorderedList')}
              className="p-2 rounded hover:bg-gray-200 transition-colors"
              title="Lista con viñetas"
            >
              <ListBulletIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => execCommand('insertOrderedList')}
              className="p-2 rounded hover:bg-gray-200 transition-colors"
              title="Lista numerada"
            >
              <NumberedListIcon className="w-4 h-4" />
            </button>
          </div>

          {/* Special elements */}
          <div className="flex items-center gap-1 border-r border-gray-300 pr-2 mr-2">
            <button
              type="button"
              onClick={() => setIsLinkDialogOpen(true)}
              className="p-2 rounded hover:bg-gray-200 transition-colors"
              title="Insertar enlace"
            >
              <LinkIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={insertBlockquote}
              className="p-2 rounded hover:bg-gray-200 transition-colors"
              title="Cita"
            >
              <ChatBubbleLeftRightIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={insertCodeBlock}
              className="p-2 rounded hover:bg-gray-200 transition-colors"
              title="Bloque de código"
            >
              <CodeBracketIcon className="w-4 h-4" />
            </button>
          </div>

          {/* Media */}
          {onImageInsert && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onImageInsert}
                className="p-2 rounded hover:bg-gray-200 transition-colors"
                title="Insertar imagen"
              >
                <PhotoIcon className="w-4 h-4" />
              </button>
            </div>
          )}
          </div>

          {/* Mode Toggle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleEditorMode}
              className={`inline-flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                editorMode === 'visual'
                  ? 'bg-electric-blue text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              title="Modo Visual"
            >
              <EyeIcon className="w-4 h-4 mr-1" />
              Visual
            </button>
            <button
              type="button"
              onClick={toggleEditorMode}
              className={`inline-flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                editorMode === 'html'
                  ? 'bg-electric-blue text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              title="Modo HTML"
            >
              <CodeBracketIcon className="w-4 h-4 mr-1" />
              HTML
            </button>
          </div>
        </div>
      </div>

      {/* Editor */}
      {editorMode === 'visual' ? (
        <ContentEditableDiv
          ref={editorRef}
          content={visualContent}
          onChange={(content: string) => {
            setVisualContent(content);
            onChange(content);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="p-4 min-h-[300px] focus:outline-none prose prose-lg max-w-none blog-content-editor"
          style={{
            wordBreak: 'break-word',
            overflowWrap: 'break-word',
            lineHeight: '1.75'
          }}
        />
      ) : (
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={handleTextareaChange}
            onKeyDown={handleTextareaKeyDown}
            placeholder="Escribe tu contenido HTML aquí..."
            className="w-full p-4 min-h-[300px] font-mono text-sm focus:outline-none resize-none bg-gray-900 text-green-400 placeholder-green-600"
            style={{
              lineHeight: '1.5',
              tabSize: '2'
            }}
            spellCheck={false}
          />
          {/* HTML Hints */}
          <div className="absolute top-2 right-2 bg-gray-800 text-gray-300 px-2 py-1 rounded text-xs">
            Modo HTML - Escribir código directamente
          </div>

          {/* HTML Snippets Panel */}
          <div className="absolute bottom-4 right-4 bg-gray-800 text-gray-300 p-3 rounded-lg shadow-lg max-w-xs">
            <h4 className="text-xs font-semibold text-green-400 mb-2">Snippets Tailwind:</h4>
            <div className="space-y-1 text-xs">
              <div className="cursor-pointer hover:text-green-400" onClick={() => insertHTMLSnippet('<h2 class="text-2xl font-bold text-gray-900 mt-8 mb-4">Título</h2>')}>
                <code>&lt;h2&gt;</code> - Título
              </div>
              <div className="cursor-pointer hover:text-green-400" onClick={() => insertHTMLSnippet('<p class="mb-4 text-gray-700 leading-relaxed">Párrafo</p>')}>
                <code>&lt;p&gt;</code> - Párrafo
              </div>
              <div className="cursor-pointer hover:text-green-400" onClick={() => insertHTMLSnippet('<ul class="list-disc list-inside mb-4 space-y-2 text-gray-700">\n  <li>Elemento</li>\n</ul>')}>
                <code>&lt;ul&gt;</code> - Lista
              </div>
              <div className="cursor-pointer hover:text-green-400" onClick={() => insertHTMLSnippet('<div class="bg-blue-50 border border-blue-200 border-l-4 border-l-blue-500 p-4 rounded-lg my-6">\n  <p class="text-blue-800 mb-0">Información importante</p>\n</div>')}>
                <code>Info Box</code> - Caja azul
              </div>
              <div className="cursor-pointer hover:text-green-400" onClick={() => insertHTMLSnippet('<div class="bg-cyan-50 border border-cyan-200 border-l-4 border-l-cyan-500 p-4 rounded-lg my-6">\n  <p class="text-cyan-800 mb-0"><strong>💡 Tip:</strong> Consejo útil</p>\n</div>')}>
                <code>Tip Box</code> - Caja cyan
              </div>
              <div className="cursor-pointer hover:text-green-400" onClick={() => insertHTMLSnippet('<div class="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 rounded-xl text-center my-8">\n  <h3 class="text-xl font-bold mb-3 text-white">Call to Action</h3>\n  <p class="mb-4 text-blue-100">Descripción</p>\n  <a href="/contacto" class="inline-block bg-white text-blue-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">Enlace</a>\n</div>')}>
                <code>CTA</code> - Call to Action
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Link Dialog */}
      {isLinkDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Insertar Enlace</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Texto del enlace
                </label>
                <input
                  type="text"
                  value={linkText}
                  onChange={(e) => setLinkText(e.target.value)}
                  placeholder="Texto que se mostrará"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL
                </label>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://ejemplo.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                type="button"
                onClick={() => {
                  setIsLinkDialogOpen(false);
                  setLinkUrl('');
                  setLinkText('');
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleLinkInsert}
                disabled={!linkUrl || !linkText}
                className="px-4 py-2 bg-electric-blue text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Insertar
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        [contenteditable] [data-placeholder]:empty::before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
        }

        [contenteditable] {
          caret-color: #1d4ed8;
        }

        [contenteditable] h1,
        [contenteditable] h2,
        [contenteditable] h3 {
          margin: 1rem 0;
        }

        [contenteditable] p {
          margin: 0.5rem 0;
        }

        [contenteditable] ul,
        [contenteditable] ol {
          margin: 1rem 0;
          padding-left: 2rem;
        }

        [contenteditable] blockquote {
          margin: 1rem 0;
        }

        [contenteditable] pre {
          margin: 1rem 0;
        }

        [contenteditable] img {
          max-width: 100%;
          height: auto;
          border-radius: 0.5rem;
          margin: 1rem 0;
        }

        [contenteditable] a {
          color: #1d4ed8;
          text-decoration: none;
        }

        [contenteditable] a:hover {
          text-decoration: underline;
        }

        /* Estilos básicos para el editor - Solo lo esencial */
        .blog-content-editor {
          /* Tailwind se encarga del resto */
        }
      `}</style>
    </div>
  );
}