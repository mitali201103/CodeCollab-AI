const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(cors());
app.use(express.json());

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// In-memory storage for projects (default boilerplate)
const defaultFiles = {
  'main.js': `// Welcome to CodeCollabAI!\n\nfunction greet(name) {\n  console.log('Hello, ' + name + '!');\n  return 'Greeted ' + name;\n}\n\nconst result = greet('World');\nconsole.log('Result:', result);\n\n// Try the AI Suggest button for real Gemini AI completions!`,
  'main.py': `# Welcome to CodeCollabAI!\n\nprint("Hello from Python!")\n\ndef fibonacci(n):\n    if n <= 1:\n        return n\n    return fibonacci(n-1) + fibonacci(n-2)\n\nprint(f"Fibonacci(10) = {fibonacci(10)}")`,
  'Main.java': `// Welcome to CodeCollabAI!\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from Java!");\n        System.out.println("Sum: " + sum(5, 3));\n    }\n    \n    public static int sum(int a, int b) {\n        return a + b;\n    }\n}`,
  'main.cpp': `// Welcome to CodeCollabAI!\n\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello from C++!" << endl;\n    int sum = 5 + 3;\n    cout << "Sum: " << sum << endl;\n    return 0;\n}`
};

const projects = {
  'default': {
    id: 'default',
    files: { ...defaultFiles }
  }
};

// WebSocket rooms for collaboration
const rooms = new Map();

// REST API Endpoints

// Get project by ID - always return fresh boilerplate
app.get('/api/project/:id', (req, res) => {
  // Always return fresh default boilerplate, ignoring any saves
  const project = {
    id: req.params.id || 'default',
    files: { ...defaultFiles }
  };
  res.json(project);
});

// Save project
app.post('/api/project/:id', (req, res) => {
  const { id } = req.params;
  const { files } = req.body;
  
  projects[id] = {
    id,
    files: files || {}
  };
  
  res.json({ success: true, project: projects[id] });
});

// AI completion endpoint (Gemini API implementation)
app.post('/api/ai/complete', async (req, res) => {
  const { code, cursorPosition, filePath, language, userPrompt, contextCode } = req.body;
  
  try {
    // Check if API key is configured
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_api_key_here') {
      return res.json({
        suggestion: '// Configure GEMINI_API_KEY in .env file to enable AI suggestions',
        provenance: 'error',
        confidence: 0,
        context: 'API key not configured'
      });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    
    // Context-aware AI assistant mode (Ctrl+K - ALWAYS edits code)
    if (userPrompt) {
      const lines = code.split('\n');
      const lineNumber = cursorPosition?.lineNumber || 1;
      const currentLine = lines[lineNumber - 1] || '';
      
      const prompt = `You are an expert coding assistant. The user is working on ${language} code and needs help at line ${lineNumber}.

CURRENT CODE IN EDITOR (use this, NOT any default template):
\`\`\`${language}
${code}
\`\`\`

Current line: "${currentLine}"

User's request: "${userPrompt}"

CRITICAL INSTRUCTIONS:
1. Return your response in this EXACT format:
###CODE_START###
[Put the complete modified code here - no escaping needed]
###CODE_END###
###EXPLANATION_START###
[Put your explanation here]
###EXPLANATION_END###

2. ALWAYS modify the CURRENT code provided above (never use templates/boilerplate)
3. Return the COMPLETE modified file content between ###CODE_START### and ###CODE_END###
4. DO NOT wrap code in markdown code blocks (no \`\`\`python or \`\`\` markers)
5. Return PLAIN CODE ONLY between the delimiters
6. If user asks to "explain", add explanatory comments/docstrings IN THE CODE
7. If user asks to "add", insert new code while keeping existing code
8. If user asks to "edit/change/modify", update the relevant parts
9. Preserve all existing code unless specifically asked to remove it

Examples:
- "explain this code" → Add detailed comments above/within the code
- "add error handling" → Insert try-catch blocks around existing code
- "add factorial function" → Insert the function while preserving existing code
- "optimize" → Rewrite code more efficiently`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      let aiResponse = response.text().trim();
      
      console.log('Raw AI Response (Context Mode):', aiResponse.substring(0, 200) + '...');
      
      // Parse using delimiter format (more reliable than JSON)
      try {
        const codeMatch = aiResponse.match(/###CODE_START###\s*([\s\S]*?)\s*###CODE_END###/);
        const explanationMatch = aiResponse.match(/###EXPLANATION_START###\s*([\s\S]*?)\s*###EXPLANATION_END###/);
        
        if (codeMatch && explanationMatch) {
          const newCode = codeMatch[1].trim();
          const explanation = explanationMatch[1].trim();
          
          console.log('Successfully extracted code (length:', newCode.length, ') and explanation');
          
          return res.json({
            newCode: newCode,
            explanation: explanation,
            provenance: 'gemini-2.0-flash',
            confidence: 0.9
          });
        }
        
        // Fallback: try JSON format
        console.log('Delimiter format not found, trying JSON fallback...');
        
        // Remove markdown code blocks
        aiResponse = aiResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        
        // Extract JSON object
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          aiResponse = jsonMatch[0];
        }
        
        // Try to parse
        let parsed;
        try {
          parsed = JSON.parse(aiResponse);
        } catch (firstError) {
          console.log('JSON parse failed, trying manual extraction...');
          
          // Try to extract manually
          const codeMatch2 = aiResponse.match(/"newCode"\s*:\s*"([\s\S]*?)"\s*,\s*"explanation"/);
          const explanationMatch2 = aiResponse.match(/"explanation"\s*:\s*"([^"]*?)"\s*\}/);
          
          if (codeMatch2 && explanationMatch2) {
            parsed = {
              newCode: codeMatch2[1].replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\\/g, '\\'),
              explanation: explanationMatch2[1]
            };
            console.log('Successfully reconstructed from JSON');
          } else {
            throw firstError;
          }
        }
        
        if (parsed && parsed.newCode) {
          return res.json({
            newCode: parsed.newCode,
            explanation: parsed.explanation || 'Code updated',
            provenance: 'gemini-2.0-flash',
            confidence: 0.9
          });
        }
        
        throw new Error('Could not extract code from response');
        
      } catch (parseError) {
        console.log('All parsing attempts failed:', parseError.message);
        console.log('Response preview:', aiResponse.substring(0, 500));
        
        // Return original code with error message
        return res.json({
          newCode: code,
          explanation: `Could not parse AI response. Please try rephrasing your request. Error: ${parseError.message}`,
          provenance: 'gemini-2.0-flash',
          confidence: 0.3
        });
      }
    }
    
    // Default suggestion mode (AI Suggest button - NEVER edits code)
    const prompt = `You are a helpful coding assistant reviewing this ${language || 'javascript'} code.

CODE TO REVIEW:
\`\`\`${language}
${code}
\`\`\`

Provide a brief code review with suggestions for improvement. Focus on:
- Code quality and best practices
- Potential bugs or issues
- Performance improvements
- Missing error handling
- Better naming or structure

Respond in plain text (NOT JSON). Keep it concise (3-5 bullet points).
Do NOT provide complete code, just suggestions.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const suggestion = response.text().trim();

    res.json({
      suggestion: suggestion,
      provenance: 'gemini-2.0-flash',
      confidence: 0.9,
      context: 'Code review suggestions (no code changes)'
    });
  } catch (error) {
    console.error('Gemini API error:', error);
    res.json({
      suggestion: '// AI service temporarily unavailable. Error: ' + error.message,
      provenance: 'error',
      confidence: 0,
      context: 'API error'
    });
  }
});

// Multi-language code execution endpoint
app.post('/api/execute', async (req, res) => {
  let { code, language, fileName, input } = req.body;
  
  if (!code || !language) {
    return res.status(400).json({ error: 'Code and language are required' });
  }

  // Strip markdown code blocks if present (in case AI added them)
  code = code.trim();
  const codeBlockRegex = /^```(?:python|java|cpp|c\+\+|javascript|js)?\s*\n([\s\S]*?)\n```$/;
  const match = code.match(codeBlockRegex);
  if (match) {
    code = match[1].trim();
    console.log('Stripped markdown code blocks from code');
  }

  const tempDir = path.join(__dirname, 'temp_exec');
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }

  const timestamp = Date.now();
  let output = '';
  let error = '';

  try {
    switch (language.toLowerCase()) {
      case 'python':
      case 'python3': {
        const filePath = path.join(tempDir, `temp_${timestamp}.py`);
        fs.writeFileSync(filePath, code);
        
        const pythonCmd = process.env.PYTHON_PATH || 'python';
        await executeCommand(`${pythonCmd} "${filePath}"`, input, (out, err) => {
          output = out;
          error = err;
        });
        
        fs.unlinkSync(filePath);
        break;
      }

      case 'java': {
        const className = fileName ? fileName.replace('.java', '') : 'Main';
        const filePath = path.join(tempDir, `${className}.java`);
        fs.writeFileSync(filePath, code);
        
        const javacCmd = process.env.JAVA_PATH || 'javac';
        const javaCmd = process.env.JAVA_RUNTIME_PATH || 'java';
        
        // Compile
        await executeCommand(`${javacCmd} "${filePath}"`, '', (out, err) => {
          if (err) {
            error = err;
          }
        });
        
        if (!error) {
          // Run
          await executeCommand(`${javaCmd} -cp "${tempDir}" ${className}`, input, (out, err) => {
            output = out;
            error = err;
          });
        }
        
        // Cleanup
        try {
          fs.unlinkSync(filePath);
          fs.unlinkSync(path.join(tempDir, `${className}.class`));
        } catch (e) { /* ignore */ }
        break;
      }

      case 'cpp':
      case 'c++': {
        const sourceFile = path.join(tempDir, `temp_${timestamp}.cpp`);
        const outputFile = path.join(tempDir, `temp_${timestamp}.exe`);
        fs.writeFileSync(sourceFile, code);
        
        const cppCmd = process.env.CPP_COMPILER_PATH || 'g++';
        
        // Compile
        await executeCommand(`${cppCmd} "${sourceFile}" -o "${outputFile}"`, '', (out, err) => {
          if (err) {
            error = err;
          }
        });
        
        if (!error) {
          // Run
          await executeCommand(`"${outputFile}"`, input, (out, err) => {
            output = out;
            error = err;
          });
        }
        
        // Cleanup
        try {
          fs.unlinkSync(sourceFile);
          if (fs.existsSync(outputFile)) fs.unlinkSync(outputFile);
        } catch (e) { /* ignore */ }
        break;
      }

      case 'javascript':
      case 'js':
      case 'node': {
        const filePath = path.join(tempDir, `temp_${timestamp}.js`);
        fs.writeFileSync(filePath, code);
        
        await executeCommand(`node "${filePath}"`, input, (out, err) => {
          output = out;
          error = err;
        });
        
        fs.unlinkSync(filePath);
        break;
      }

      default:
        return res.status(400).json({ 
          error: `Unsupported language: ${language}. Supported: JavaScript, Python, Java, C++` 
        });
    }

    res.json({
      success: !error,
      output: output || '',
      error: error || '',
      language,
      timestamp: Date.now()
    });

  } catch (err) {
    console.error('Execution error:', err);
    res.status(500).json({
      success: false,
      output: '',
      error: err.message || 'Execution failed',
      language
    });
  }
});

// Helper function to execute shell commands
function executeCommand(command, input, callback) {
  return new Promise((resolve) => {
    const childProcess = exec(command, { timeout: 10000, maxBuffer: 1024 * 1024 }, (error, stdout, stderr) => {
      callback(stdout, stderr || (error ? error.message : ''));
      resolve();
    });
    
    // Send input to stdin if provided
    if (input && childProcess.stdin) {
      childProcess.stdin.write(input);
      childProcess.stdin.end();
    }
  });
}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// WebSocket connection handler
wss.on('connection', (ws, req) => {
  const url = new URL(req.url, 'http://localhost');
  const roomId = url.searchParams.get('room') || 'default';
  
  console.log(`Client joined room: ${roomId}`);
  
  // Add client to room
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Set());
  }
  rooms.get(roomId).add(ws);
  
  // Send welcome message
  ws.send(JSON.stringify({
    type: 'welcome',
    roomId,
    timestamp: Date.now()
  }));
  
  // Handle incoming messages
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      
      // Broadcast to all clients in the same room except sender
      const room = rooms.get(roomId);
      if (room) {
        room.forEach(client => {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
          }
        });
      }
    } catch (err) {
      console.error('WebSocket message error:', err);
    }
  });
  
  // Handle disconnect
  ws.on('close', () => {
    console.log(`Client left room: ${roomId}`);
    const room = rooms.get(roomId);
    if (room) {
      room.delete(ws);
      if (room.size === 0) {
        rooms.delete(roomId);
      }
    }
  });
  
  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 WebSocket server ready`);
});
