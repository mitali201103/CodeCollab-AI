import { useState, useEffect } from 'react';
import Editor from './Editor';
import RunPane from './RunPane';
import CollabClient from './CollabClient';
import { loadProject, saveProject, getAICompletion, executeCode } from './api';
import './App.css';

function App() {
  const [code, setCode] = useState('// Loading...');
  const [output, setOutput] = useState([]);
  const [users, setUsers] = useState([]);
  const [projectId] = useState('default');
  const [fileName, setFileName] = useState('main.js');
  const [language, setLanguage] = useState('javascript');
  const [collabClient, setCollabClient] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [cursorPosition, setCursorPosition] = useState(null);
  const [isAIProcessing, setIsAIProcessing] = useState(false);
  const [executionAbortController, setExecutionAbortController] = useState(null);

  const languageMap = {
    'main.js': { lang: 'javascript', display: 'JavaScript' },
    'main.py': { lang: 'python', display: 'Python' },
    'Main.java': { lang: 'java', display: 'Java' },
    'main.cpp': { lang: 'cpp', display: 'C++' }
  };

  // Load project on mount
  useEffect(() => {
    loadProject(projectId).then(project => {
      const fileContent = project.files[fileName] || '// Start coding...';
      setCode(fileContent);
      setLanguage(languageMap[fileName]?.lang || 'javascript');
    });

    // Initialize WebSocket collaboration
    const client = new CollabClient(projectId, {
      onEdit: (data) => {
        if (data.fileName === fileName) {
          setCode(data.content);
        }
      },
      onCursor: (data) => {
        // Update user cursors
        setUsers(prev => {
          const filtered = prev.filter(u => u.userId !== data.userId);
          return [...filtered, data];
        });
      },
      onUserJoin: (data) => {
        console.log('User joined:', data);
      }
    });

    client.connect();
    setCollabClient(client);

    return () => {
      client.disconnect();
    };
  }, [projectId, fileName]);

  const handleCodeChange = (newCode) => {
    setCode(newCode);
    
    // Save to server
    saveProject(projectId, { [fileName]: newCode });
    
    // Broadcast to other users
    if (collabClient) {
      collabClient.sendEdit(newCode, fileName);
    }
  };

  const handleFileChange = (newFileName) => {
    // Switch to new file and load default boilerplate
    setFileName(newFileName);
    setLanguage(languageMap[newFileName]?.lang || 'javascript');
    
    // Fetch fresh boilerplate from server
    loadProject(projectId).then(project => {
      const fileContent = project.files[newFileName] || '// Start coding...';
      setCode(fileContent);
    });
  };

  const handleRun = async () => {
    setIsRunning(true);
    const abortController = new AbortController();
    setExecutionAbortController(abortController);
    
    setOutput([{ type: 'info', text: `Running ${languageMap[fileName]?.display || language} code...`, timestamp: Date.now() }]);
    
    try {
      // For JavaScript, use in-browser execution
      if (language === 'javascript') {
        runJavaScriptInBrowser();
      } else {
        // For other languages, use server-side execution with abort signal
        const result = await executeCode(code, language, fileName, userInput, abortController.signal);
        
        if (result.success) {
          if (result.output) {
            const lines = result.output.split('\n').filter(line => line.trim());
            lines.forEach(line => {
              setOutput(prev => [...prev, {
                type: 'log',
                text: line,
                timestamp: Date.now()
              }]);
            });
          }
          setOutput(prev => [...prev, {
            type: 'info',
            text: '✓ Execution completed',
            timestamp: Date.now()
          }]);
        } else {
          setOutput(prev => [...prev, {
            type: 'error',
            text: result.error || 'Execution failed',
            timestamp: Date.now()
          }]);
        }
        setIsRunning(false);
        setExecutionAbortController(null);
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        // Abort was already handled by handleStopExecution
        return;
      }
      setOutput(prev => [...prev, {
        type: 'error',
        text: `Execution error: ${error.message}`,
        timestamp: Date.now()
      }]);
      setIsRunning(false);
      setExecutionAbortController(null);
    }
  };

  const runJavaScriptInBrowser = () => {
    setIsRunning(true);
    setOutput([{ type: 'info', text: 'Running JavaScript in browser...', timestamp: Date.now() }]);
    
    // Create sandboxed iframe
    const iframe = document.getElementById('sandbox-iframe');
    if (iframe) {
      iframe.remove();
    }

    const newIframe = document.createElement('iframe');
    newIframe.id = 'sandbox-iframe';
    newIframe.style.display = 'none';
    newIframe.sandbox = 'allow-scripts';
    document.body.appendChild(newIframe);

    // Inject console override to capture output
    const consoleScript = `
      <script>
        const originalConsole = {
          log: console.log,
          error: console.error,
          warn: console.warn
        };
        
        console.log = function(...args) {
          window.parent.postMessage({
            type: 'console',
            level: 'log',
            text: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '),
            timestamp: Date.now()
          }, '*');
          originalConsole.log(...args);
        };
        
        console.error = function(...args) {
          window.parent.postMessage({
            type: 'console',
            level: 'error',
            text: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '),
            timestamp: Date.now()
          }, '*');
          originalConsole.error(...args);
        };
        
        console.warn = function(...args) {
          window.parent.postMessage({
            type: 'console',
            level: 'warn',
            text: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '),
            timestamp: Date.now()
          }, '*');
          originalConsole.warn(...args);
        };
        
        window.onerror = function(msg, url, line, col, error) {
          window.parent.postMessage({
            type: 'console',
            level: 'error',
            text: 'Error: ' + msg + ' (line ' + line + ')',
            timestamp: Date.now()
          }, '*');
          return false;
        };
      <\/script>
      <script>
        ${code}
      <\/script>
    `;

    // Listen for console messages
    const messageHandler = (event) => {
      if (event.data.type === 'console') {
        setOutput(prev => [...prev, event.data]);
      }
    };

    window.addEventListener('message', messageHandler);

    // Write code to iframe
    newIframe.srcdoc = consoleScript;

    // Cleanup after execution
    setTimeout(() => {
      setIsRunning(false);
      window.removeEventListener('message', messageHandler);
    }, 1000);
  };

  const handleAISuggest = async () => {
    try {
      setOutput(prev => [...prev, {
        type: 'info',
        text: 'Requesting AI code review...',
        timestamp: Date.now()
      }]);
      
      const result = await getAICompletion(code, 0, fileName, language);
      
      // Format the suggestion with better structure
      let formattedSuggestion = `📋 AI Code Review (${result.provenance}):\n\n`;
      
      // Parse bullet points and format them
      const suggestion = result.suggestion || '';
      const lines = suggestion.split('\n');
      
      lines.forEach(line => {
        const trimmed = line.trim();
        if (trimmed.startsWith('*')) {
          // Main bullet point
          formattedSuggestion += `\n${trimmed}\n`;
        } else if (trimmed.startsWith('-')) {
          // Sub bullet point
          formattedSuggestion += `  ${trimmed}\n`;
        } else if (trimmed) {
          // Regular text
          formattedSuggestion += `${trimmed}\n`;
        }
      });
      
      setOutput(prev => [...prev, {
        type: 'info',
        text: formattedSuggestion,
        timestamp: Date.now()
      }]);
    } catch (error) {
      setOutput(prev => [...prev, {
        type: 'error',
        text: 'AI request failed: ' + error.message,
        timestamp: Date.now()
      }]);
    }
  };

  const handleStopExecution = () => {
    if (executionAbortController) {
      executionAbortController.abort();
      setExecutionAbortController(null);
    }
    setIsRunning(false);
    setOutput(prev => [...prev, {
      type: 'warning',
      text: '⚠ Execution stopped by user',
      timestamp: Date.now()
    }]);
  };

  const handleEditorClick = (position) => {
    // Store cursor position and show AI dialog
    setCursorPosition(position);
    setShowAIDialog(true);
    setAiPrompt('');
  };

  const handleAIDialogSubmit = async () => {
    if (!aiPrompt.trim() || !cursorPosition) return;
    
    setIsAIProcessing(true);
    setShowAIDialog(false);
    
    try {
      setOutput(prev => [...prev, {
        type: 'info',
        text: `AI Processing: "${aiPrompt}"`,
        timestamp: Date.now()
      }]);

      // Get the code context around cursor position
      const lines = code.split('\n');
      const contextStart = Math.max(0, cursorPosition.lineNumber - 5);
      const contextEnd = Math.min(lines.length, cursorPosition.lineNumber + 5);
      const contextCode = lines.slice(contextStart, contextEnd).join('\n');
      
      // Call AI with context-aware prompt
      const result = await getAICompletion(
        code, 
        cursorPosition, 
        fileName, 
        language,
        aiPrompt,
        contextCode
      );
      
      console.log('AI Result:', result); // Debug log
      
      // Context AI (Ctrl+K) ALWAYS returns newCode - apply it immediately
      if (result.newCode) {
        let cleanCode = result.newCode.trim();
        
        // Strip markdown code blocks if AI included them (safety check)
        const codeBlockRegex = /^```(?:python|java|cpp|c\+\+|javascript|js)?\s*\n([\s\S]*?)\n```$/;
        const match = cleanCode.match(codeBlockRegex);
        if (match) {
          cleanCode = match[1].trim();
          console.log('Stripped markdown code blocks from AI response');
        }
        
        // Update editor content
        setCode(cleanCode);
        
        // Trigger save and sync
        saveProject(projectId, { [fileName]: cleanCode });
        if (collabClient) {
          collabClient.sendEdit(cleanCode, fileName);
        }
        
        setOutput(prev => [...prev, {
          type: 'success',
          text: `✓ Code updated: ${result.explanation || 'Changes applied successfully'}`,
          timestamp: Date.now()
        }]);
      } else if (result.explanation && !result.suggestion) {
        // Fallback: if only explanation provided
        setOutput(prev => [...prev, {
          type: 'warning',
          text: `⚠ AI returned explanation only:\n${result.explanation}`,
          timestamp: Date.now()
        }]);
      } else if (result.suggestion) {
        // This shouldn't happen with Ctrl+K, but handle it
        setOutput(prev => [...prev, {
          type: 'info',
          text: `AI Suggestion:\n${result.suggestion}`,
          timestamp: Date.now()
        }]);
      } else {
        // Complete fallback
        setOutput(prev => [...prev, {
          type: 'error',
          text: `Unexpected AI response format:\n${JSON.stringify(result, null, 2)}`,
          timestamp: Date.now()
        }]);
      }
    } catch (error) {
      setOutput(prev => [...prev, {
        type: 'error',
        text: 'AI request failed: ' + error.message,
        timestamp: Date.now()
      }]);
    } finally {
      setIsAIProcessing(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>CodeCollabAI</h1>
        <div className="file-tabs">
          {Object.keys(languageMap).map(file => (
            <button
              key={file}
              className={`file-tab ${fileName === file ? 'active' : ''}`}
              onClick={() => handleFileChange(file)}
            >
              {file}
            </button>
          ))}
        </div>
        <div className="users">
          {users.length > 0 && (
            <span className="user-count">{users.length + 1} user(s) online</span>
          )}
        </div>
      </header>
      
      <div className="app-body">
        <div className="editor-section">
          <div className="editor-header">
            <span className="file-name">
              {fileName} <span className="language-badge">{languageMap[fileName]?.display}</span>
            </span>
            <span className="editor-hint">💡 Press Ctrl+K to edit code with AI</span>
            <div className="editor-actions">
              <button onClick={handleAISuggest} className="btn-ai" title="Get code review and suggestions (shows in output, doesn't edit code)">
                ✨ AI Suggest
              </button>
              {isRunning ? (
                <button onClick={handleStopExecution} className="btn-stop" title="Stop execution">
                  ⏹ Stop
                </button>
              ) : (
                <button onClick={handleRun} className="btn-run" title="Execute the code">
                  ▶ Run
                </button>
              )}
            </div>
          </div>
          <Editor 
            value={code} 
            onChange={handleCodeChange}
            language={language}
            onEditorClick={handleEditorClick}
          />
        </div>
        
        <div className="output-section">
          <RunPane output={output} onClear={() => setOutput([])} />
          {language !== 'javascript' && (
            <div className="input-section">
              <label className="input-label">Program Input (stdin):</label>
              <textarea
                className="input-box"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Enter input for your program (e.g., test data, user responses)"
                rows="3"
              />
            </div>
          )}
        </div>
      </div>

      {/* AI Assistant Dialog */}
      {showAIDialog && (
        <div className="ai-dialog-overlay" onClick={() => setShowAIDialog(false)}>
          <div className="ai-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="ai-dialog-header">
              <h3>✨ AI Assistant</h3>
              <button className="ai-dialog-close" onClick={() => setShowAIDialog(false)}>×</button>
            </div>
            <div className="ai-dialog-body">
              <p className="ai-dialog-hint">
                Tell AI how to modify the code at line {cursorPosition?.lineNumber || 0}:
              </p>
              <textarea
                className="ai-dialog-input"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Examples (AI will edit your code):&#10;• Explain this code (adds comments)&#10;• Add error handling here&#10;• Add user input for this variable&#10;• Optimize this function&#10;• Fix the bug in this line&#10;• Add docstring documentation&#10;&#10;Note: Your code will be modified based on your request!"
                rows="5"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.ctrlKey) {
                    handleAIDialogSubmit();
                  }
                }}
              />
              <div className="ai-dialog-actions">
                <button className="btn-cancel" onClick={() => setShowAIDialog(false)}>
                  Cancel
                </button>
                <button 
                  className="btn-submit" 
                  onClick={handleAIDialogSubmit}
                  disabled={!aiPrompt.trim()}
                >
                  Ask AI (Ctrl+Enter)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAIProcessing && (
        <div className="ai-processing-indicator">
          <div className="spinner"></div>
          <span>AI is thinking...</span>
        </div>
      )}
    </div>
  );
}

export default App;
