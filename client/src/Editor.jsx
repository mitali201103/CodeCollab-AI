import MonacoEditor from '@monaco-editor/react';
import { useRef } from 'react';

function Editor({ value, onChange, language = 'javascript', onEditorClick }) {
  const editorRef = useRef(null);
  
  const languageMap = {
    javascript: 'javascript',
    python: 'python',
    java: 'java',
    cpp: 'cpp'
  };

  const handleEditorChange = (newValue) => {
    onChange(newValue || '');
  };

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    
    // Listen for Ctrl+K shortcut to trigger AI assistant
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyK, () => {
      const position = editor.getPosition();
      if (onEditorClick) {
        onEditorClick(position);
      }
    });

    // Also listen for right-click context menu
    editor.onContextMenu((e) => {
      if (onEditorClick) {
        onEditorClick(e.target.position);
      }
    });
  };

  return (
    <div style={{ flex: 1, overflow: 'hidden' }}>
      <MonacoEditor
        height="100%"
        defaultLanguage={languageMap[language] || 'javascript'}
        language={languageMap[language] || 'javascript'}
        theme="vs-dark"
        value={value}
        onChange={handleEditorChange}
        onMount={handleEditorDidMount}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: 'on',
          roundedSelection: true,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: 'on',
        }}
      />
    </div>
  );
}

export default Editor;
