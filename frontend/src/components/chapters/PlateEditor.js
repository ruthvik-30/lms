import { useCallback } from 'react';
import { Plate, PlateContent, usePlateEditor } from '@udecode/plate-core/react';
import { BoldPlugin, ItalicPlugin, UnderlinePlugin, StrikethroughPlugin } from '@udecode/plate-basic-marks/react';
import { HeadingPlugin } from '@udecode/plate-heading/react';
import './PlateEditor.css';

// Convert Plate value to our stored JSON format
export function contentToHtml(content) {
  if (!content || !Array.isArray(content) || content.length === 0) return '';

  const renderNode = (node) => {
    if (!node.children) {
      let text = node.text || '';
      if (node.bold) text = `<strong>${text}</strong>`;
      if (node.italic) text = `<em>${text}</em>`;
      if (node.underline) text = `<u>${text}</u>`;
      if (node.strikethrough) text = `<s>${text}</s>`;
      return text;
    }
    const inner = node.children.map(renderNode).join('');
    switch (node.type) {
      case 'h1': return `<h1>${inner}</h1>`;
      case 'h2': return `<h2>${inner}</h2>`;
      case 'h3': return `<h3>${inner}</h3>`;
      case 'blockquote': return `<blockquote>${inner}</blockquote>`;
      default: return `<p>${inner}</p>`;
    }
  };

  return content.map(renderNode).join('');
}

const PLUGINS = [
  BoldPlugin,
  ItalicPlugin,
  UnderlinePlugin,
  StrikethroughPlugin,
  HeadingPlugin,
];

const INITIAL_VALUE = [{ type: 'p', children: [{ text: '' }] }];

export default function PlateEditor({ initialContent = [], onChange }) {
  const value = initialContent.length > 0 ? initialContent : INITIAL_VALUE;

  const editor = usePlateEditor({
    plugins: PLUGINS,
    value,
  });

  const handleChange = useCallback((newValue) => {
    onChange?.(newValue);
  }, [onChange]);

  const format = (key) => {
    const actionMap = {
      bold: 'toggleBold',
      italic: 'toggleItalic',
      underline: 'toggleUnderline',
      strikethrough: 'toggleStrikethrough',
    };

    const action = actionMap[key];
    if (!editor || !action) return;

    editor.tf?.[action]?.();
  };

  return (
    <div className="plate-editor">
      <div className="plate-toolbar">
        <button type="button" className="toolbar-btn" style={{ fontWeight: 'bold' }}
          onMouseDown={e => { e.preventDefault(); format('bold'); }}>B</button>
        <button type="button" className="toolbar-btn" style={{ fontStyle: 'italic' }}
          onMouseDown={e => { e.preventDefault(); format('italic'); }}>I</button>
        <button type="button" className="toolbar-btn" style={{ textDecoration: 'underline' }}
          onMouseDown={e => { e.preventDefault(); format('underline'); }}>U</button>
        <button type="button" className="toolbar-btn" style={{ textDecoration: 'line-through' }}
          onMouseDown={e => { e.preventDefault(); format('strikethrough'); }}>S</button>
        <div className="toolbar-sep" />
        <button type="button" className="toolbar-btn"
          onMouseDown={e => { e.preventDefault(); editor?.tf?.toggleHeading2?.(); }}>H2</button>
        <button type="button" className="toolbar-btn"
          onMouseDown={e => { e.preventDefault(); editor?.tf?.toggleHeading3?.(); }}>H3</button>
        <button type="button" className="toolbar-btn"
          onMouseDown={e => { e.preventDefault(); editor?.tf?.toggleParagraph?.(); }}>¶</button>
      </div>

      <Plate editor={editor} onChange={handleChange}>
        <PlateContent
          className="plate-content"
          placeholder="Start writing your chapter content here…"
        />
      </Plate>
    </div>
  );
}