# 🚀 CodeCollabAI

**An AI-powered collaborative web IDE with real-time multi-user editing, intelligent code assistance powered by Google Gemini 2.0 Flash, and multi-language execution support.**

<div align="center">

![Status](https://img.shields.io/badge/status-active-success.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)
![AI](https://img.shields.io/badge/AI-Gemini%202.0%20Flash-orange.svg)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Installation & Setup](#-installation--setup)
- [Usage Guide](#-usage-guide)
- [API Documentation](#-api-documentation)
- [WebSocket Protocol](#-websocket-protocol)
- [Supported Languages](#-supported-languages)
- [Configuration](#-configuration)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Overview

**CodeCollabAI** is a full-stack collaborative coding platform that enables multiple developers to write, execute, and debug code in real-time. Built with modern web technologies, it features:

- **Real-time collaboration** using WebSocket technology
- **AI-powered code assistance** via Google Gemini 2.0 Flash (free tier)
- **Multi-language support** with both client-side and server-side execution
- **Professional code editor** using Monaco Editor (VS Code's editor)
- **Instant code execution** with live output streaming

Perfect for pair programming, coding interviews, educational purposes, or collaborative debugging sessions.

---

## ✨ Features

### 🎨 **Editor Features**
- ✅ **Syntax Highlighting** - Full support for JavaScript, Python, Java, and C++
- ✅ **IntelliSense** - Auto-completion and code suggestions
- ✅ **Multi-file Support** - Switch between different language files instantly
- ✅ **Dark Theme** - Eye-friendly VS Code dark theme
- ✅ **Line Numbers** - Easy code navigation
- ✅ **Word Wrap** - Better code readability

### 🤖 **AI Capabilities**
- ✅ **AI Code Review** - Get instant suggestions and best practices (`✨ AI Suggest` button)
- ✅ **Context-Aware Editing** - AI modifies your code based on natural language instructions (`Ctrl+K`)
- ✅ **Smart Completions** - Powered by Google Gemini 2.0 Flash (free)
- ✅ **Code Explanation** - AI adds comments and documentation to explain code
- ✅ **Bug Detection** - AI identifies potential issues and suggests fixes

### 🔄 **Real-time Collaboration**
- ✅ **Live Code Sync** - See changes from other users instantly
- ✅ **User Presence** - Track who's currently online
- ✅ **Room-based Sessions** - Multiple isolated collaboration rooms
- ✅ **Cursor Tracking** - See where other users are editing

### ⚡ **Code Execution**
- ✅ **JavaScript** - In-browser execution using sandboxed iframes
- ✅ **Python** - Server-side execution with full standard library
- ✅ **Java** - Automatic compilation and execution
- ✅ **C++** - Compile and run with g++/MinGW
- ✅ **Custom Input** - Provide stdin input for programs
- ✅ **Live Output** - Real-time console output streaming
- ✅ **Error Handling** - Detailed error messages and stack traces

---

## 🛠 Tech Stack

### **Frontend**
| Technology | Purpose |
|------------|---------|
| **React 18** | Modern UI framework with hooks |
| **Vite 5** | Lightning-fast build tool and dev server |
| **Monaco Editor** | Same editor powering VS Code |
| **WebSocket Client** | Real-time bidirectional communication |
| **Fetch API** | RESTful API communication |

### **Backend**
| Technology | Purpose |
|------------|---------|
| **Node.js** | JavaScript runtime for server |
| **Express 4** | Web application framework |
| **WebSocket (ws)** | Real-time collaboration protocol |
| **Google Generative AI** | Gemini 2.0 Flash integration |
| **Child Process** | Multi-language code execution |
| **dotenv** | Environment variable management |

### **Development Tools**
- **Git** - Version control
- **npm** - Package management
- **ESLint** - Code quality
- **VS Code** - Recommended IDE

---

## 🏗 Architecture

### **System Architecture Diagram**

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    React Application                      │  │
│  │  ┌────────────┐  ┌──────────────┐  ┌─────────────────┐  │  │
│  │  │  App.jsx   │  │ Editor.jsx   │  │   RunPane.jsx   │  │  │
│  │  │ (Main UI)  │  │(Monaco Editor)│  │ (Output View)   │  │  │
│  │  └────────────┘  └──────────────┘  └─────────────────┘  │  │
│  │  ┌────────────────────┐  ┌──────────────────────────┐   │  │
│  │  │  CollabClient.js   │  │       api.js             │   │  │
│  │  │(WebSocket Manager) │  │  (HTTP API Client)       │   │  │
│  │  └────────────────────┘  └──────────────────────────┘   │  │
│  └──────────────────────────────────────────────────────────┘  │
│               │                            │                    │
│          WebSocket                      HTTP/REST               │
│               │                            │                    │
└───────────────┼────────────────────────────┼────────────────────┘
                │                            │
                ▼                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                         SERVER LAYER                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                Express Server (index.js)                  │  │
│  │  ┌────────────────────┐  ┌────────────────────────────┐  │  │
│  │  │   HTTP Endpoints   │  │   WebSocket Server (wss)   │  │  │
│  │  │  • /api/project    │  │  • Room Management         │  │  │
│  │  │  • /api/execute    │  │  • Broadcast Edits         │  │  │
│  │  │  • /api/ai/complete│  │  • User Presence           │  │  │
│  │  └────────────────────┘  └────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
│               │                            │                    │
│          External                      Child                    │
│           APIs                        Process                   │
│               │                            │                    │
└───────────────┼────────────────────────────┼────────────────────┘
                │                            │
                ▼                            ▼
    ┌──────────────────────┐    ┌──────────────────────────┐
    │  Google Gemini API   │    │  Language Runtimes       │
    │  (AI Completions)    │    │  • Python Interpreter    │
    │  gemini-2.0-flash    │    │  • Java JDK (javac/java) │
    └──────────────────────┘    │  • g++ Compiler          │
                                 │  • Node.js Runtime       │
                                 └──────────────────────────┘
```

### **Client-Server Interaction Flow**

```
┌──────────┐                                               ┌──────────┐
│  Client  │                                               │  Server  │
│ (Browser)│                                               │(Node.js) │
└────┬─────┘                                               └─────┬────┘
     │                                                           │
     │  1. HTTP GET /api/project/default                        │
     ├──────────────────────────────────────────────────────────►
     │                                                           │
     │  2. Return project files (default boilerplate)           │
     ◄──────────────────────────────────────────────────────────┤
     │                                                           │
     │  3. WebSocket Connect: ws://localhost:3001/collab?room=default
     ├──────────────────────────────────────────────────────────►
     │                                                           │
     │  4. Send welcome message {type: 'welcome'}               │
     ◄──────────────────────────────────────────────────────────┤
     │                                                           │
     │  5. User types code...                                   │
     │                                                           │
     │  6. WebSocket: {type: 'edit', content: 'new code', ...}  │
     ├──────────────────────────────────────────────────────────►
     │                                                           │
     │  7. Broadcast to other clients in room                   │
     │                            ┌──────────────────────────────┤
     │                            │                              │
     │  8. Click "Run" button     │                              │
     │                            │                              │
     │  9. HTTP POST /api/execute │                              │
     ├────────────────────────────┼──────────────────────────────►
     │                            │                              │
     │                            │  10. Execute code            │
     │                            │      (Python/Java/C++)       │
     │                            │      using child_process     │
     │                            │                              │
     │  11. Return output/errors  │                              │
     ◄────────────────────────────┼──────────────────────────────┤
     │                            │                              │
     │  12. Display in RunPane    │                              │
     │                            │                              │
     │  13. Click "AI Suggest"    │                              │
     │                            │                              │
     │  14. POST /api/ai/complete │                              │
     ├────────────────────────────┼──────────────────────────────►
     │                            │                              │
     │                            │  15. Call Gemini API         │
     │                            │      (Google Generative AI)  │
     │                            │                              │
     │  16. Return AI suggestions │                              │
     ◄────────────────────────────┼──────────────────────────────┤
     │                            │                              │
     │  17. Display in output     │                              │
     │                            │                              │
```

### **AI Workflow (Ctrl+K Context-Aware Editing)**

```
User presses Ctrl+K → AI Dialog Opens → User enters prompt
                            │
                            ▼
        POST /api/ai/complete {
            code: "current file content",
            cursorPosition: {line: 5, column: 10},
            userPrompt: "add error handling",
            language: "python"
        }
                            │
                            ▼
        Server sends to Gemini API with structured prompt
                            │
                            ▼
        Gemini processes and returns:
        ###CODE_START###
        [Complete modified code]
        ###CODE_END###
        ###EXPLANATION_START###
        [What was changed]
        ###EXPLANATION_END###
                            │
                            ▼
        Client replaces editor content with new code
        Client broadcasts changes via WebSocket
        Client saves to server via HTTP POST
```

---

## 📁 Project Structure

```
CodeCollabAI/
│
├── 📄 .env                          # Environment variables (API keys, ports)
├── 📄 .gitignore                    # Git ignore rules
├── 📄 README.md                     # This file
│
├── 📂 client/                       # Frontend React application
│   ├── 📄 index.html                # HTML entry point
│   ├── 📄 package.json              # Frontend dependencies
│   ├── 📄 vite.config.js            # Vite build configuration
│   │
│   └── 📂 src/                      # React source code
│       ├── 📄 main.jsx              # React app entry point
│       ├── 📄 App.jsx               # Main application component
│       ├── 📄 App.css               # Main application styles
│       ├── 📄 index.css             # Global styles
│       │
│       ├── 📄 Editor.jsx            # Monaco Editor wrapper component
│       ├── 📄 RunPane.jsx           # Code output/console component
│       ├── 📄 RunPane.css           # RunPane styles
│       │
│       ├── 📄 CollabClient.js       # WebSocket client manager
│       └── 📄 api.js                # HTTP API client functions
│
└── 📂 server/                       # Backend Node.js server
    ├── 📄 package.json              # Backend dependencies
    ├── 📄 index.js                  # Express server + WebSocket + AI logic
    │
    └── 📂 temp_exec/                # Temporary directory for code execution
        └── (generated files)        # .py, .java, .cpp, .class, .exe files
```

### **Key Files Explained**

| File | Purpose |
|------|---------|
| `client/src/App.jsx` | Main UI orchestration, state management, file switching |
| `client/src/Editor.jsx` | Monaco Editor integration, keyboard shortcuts (Ctrl+K) |
| `client/src/RunPane.jsx` | Display execution output, logs, errors |
| `client/src/CollabClient.js` | WebSocket connection management, real-time sync |
| `client/src/api.js` | HTTP API wrapper functions (execute, AI, save/load) |
| `server/index.js` | Express routes, WebSocket server, code execution, AI integration |
| `.env` | Configuration (GEMINI_API_KEY, PORT, paths to compilers) |

---

## 📦 Prerequisites

Before setting up the project, ensure you have the following installed:

### **Required**
- ✅ **Node.js** (v16.0.0 or higher) - [Download](https://nodejs.org/)
- ✅ **npm** (comes with Node.js) or **yarn**
- ✅ **Git** (for version control) - [Download](https://git-scm.com/)

### **Optional (for multi-language support)**
- ✅ **Python 3.x** - [Download](https://www.python.org/) (for Python code execution)
- ✅ **Java JDK 11+** - [Download](https://www.oracle.com/java/technologies/downloads/) (for Java execution)
- ✅ **g++** or **MinGW** - [Download](https://sourceforge.net/projects/mingw/) (for C++ execution)

### **API Requirements**
- ✅ **Google Gemini API Key** (free) - [Get one here](https://aistudio.google.com/app/apikey)

### **Verification Commands**
```cmd
node --version    # Should show v16.0.0 or higher
npm --version     # Should show 7.0.0 or higher
python --version  # Should show Python 3.x
java -version     # Should show Java 11 or higher
g++ --version     # Should show g++ version
```

---

## 🚀 Installation & Setup

Follow these steps to get the project running on your local machine:

### **Step 1: Clone or Receive Project Files**

If you received the project as a ZIP file from Git tracking, extract it to a folder. The structure should look like:

```
CodeCollabAI/
├── client/
├── server/
├── .gitignore
└── README.md
```

### **Step 2: Create Environment Configuration**

1. Create a `.env` file in the **root directory** (same level as `client/` and `server/` folders):

```cmd
type nul > .env
```

2. Open `.env` in a text editor and add:

```env
# === REQUIRED ===
GEMINI_API_KEY=your_actual_gemini_api_key_here

# === OPTIONAL (defaults shown) ===
PORT=3001
NODE_ENV=development

# Language Runtime Paths (optional - uses system PATH if not specified)
PYTHON_PATH=python
JAVA_PATH=javac
JAVA_RUNTIME_PATH=java
CPP_COMPILER_PATH=g++
```

3. **Get your Gemini API Key:**
   - Visit https://aistudio.google.com/app/apikey
   - Sign in with your Google account
   - Click "Create API Key"
   - Copy the key and replace `your_actual_gemini_api_key_here` in `.env`

### **Step 3: Install Server Dependencies**

```cmd
cd server
npm install
```

This installs:
- `express` - Web server framework
- `ws` - WebSocket library
- `cors` - Cross-origin resource sharing
- `dotenv` - Environment variable loader
- `@google/generative-ai` - Gemini AI SDK

### **Step 4: Install Client Dependencies**

```cmd
cd client
npm install
```

This installs:
- `react` & `react-dom` - UI library
- `@monaco-editor/react` - Code editor component
- `vite` - Build tool and dev server

### **Step 5: Start the Server**

Open a terminal in the `server/` directory:

```cmd
cd server
node index.js
```

You should see:
```
🚀 Server running on http://localhost:3001
📡 WebSocket server ready
```

**Keep this terminal open** - the server must keep running.

### **Step 6: Start the Client (in a NEW terminal)**

Open a **new terminal** in the `client/` directory:

```cmd
cd client
npm run dev
```

You should see:
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### **Step 7: Open in Browser**

Navigate to **http://localhost:5173** in your web browser.

You should see the CodeCollabAI interface with:
- File tabs at the top (main.js, main.py, Main.java, main.cpp)
- Monaco editor in the center
- Run pane on the right
- Buttons: "✨ AI Suggest" and "▶ Run"

---

## 📖 Usage Guide

### **Basic Workflow**

1. **Choose a Language**
   - Click on file tabs: `main.js`, `main.py`, `Main.java`, or `main.cpp`
   - The editor will load default boilerplate code for that language

2. **Write Code**
   - Type directly in the Monaco editor
   - Enjoy syntax highlighting, auto-indentation, and bracket matching
   - Code is automatically saved as you type

3. **Run Code**
   - Click the **"▶ Run"** button
   - JavaScript runs in-browser (instant)
   - Python, Java, C++ run on the server
   - View output in the right pane

4. **Use AI Assistance**
   - **AI Code Review**: Click **"✨ AI Suggest"** for code improvement tips
   - **AI Code Editing**: Press **Ctrl+K** to modify code with natural language
     - Example: "add error handling"
     - Example: "explain this function"
     - Example: "optimize this loop"

5. **Collaborate**
   - Open the same URL in multiple browser tabs
   - See real-time changes from other users
   - User count shows in the top-right

### **AI Features Explained**

#### **1. AI Suggest (✨ AI Suggest Button)**
- **Purpose**: Get code review and suggestions
- **Behavior**: **Does NOT modify your code**
- **Output**: Shows suggestions in the output pane
- **Use Cases**:
  - "How can I improve this code?"
  - "Are there any bugs?"
  - "What are best practices here?"

#### **2. Context-Aware Editing (Ctrl+K)**
- **Purpose**: AI modifies your code based on instructions
- **Behavior**: **Replaces editor content** with updated code
- **Output**: Shows explanation of changes in output pane
- **Use Cases**:
  - "add error handling" → Wraps code in try-catch
  - "explain this code" → Adds detailed comments
  - "add user input for this variable" → Adds input() statements
  - "optimize this function" → Rewrites more efficiently
  - "fix the bug" → AI corrects the issue

### **Keyboard Shortcuts**

| Shortcut | Action |
|----------|--------|
| `Ctrl+K` | Open AI assistant dialog |
| `Ctrl+S` | Auto-save (always active) |
| `Ctrl+/` | Toggle line comment |
| `Ctrl+Enter` | Submit AI prompt in dialog |
| `Esc` | Close AI dialog |

### **Input for Programs**

For Python, Java, and C++ programs that need user input (e.g., `input()` in Python, `Scanner` in Java):

1. Locate the **"Program Input (stdin)"** text area below the output pane
2. Enter your input data (one value per line if multiple inputs)
3. Click **"▶ Run"**

Example for Python:
```python
name = input("Enter name: ")
age = int(input("Enter age: "))
print(f"Hello {name}, you are {age} years old")
```

Input box:
```
John
25
```

---

## 🌐 API Documentation

### **REST Endpoints**

#### **1. Load Project**
```http
GET /api/project/:id
```

**Description**: Load project files (always returns fresh default boilerplate)

**Response**:
```json
{
  "id": "default",
  "files": {
    "main.js": "// JavaScript code...",
    "main.py": "# Python code...",
    "Main.java": "// Java code...",
    "main.cpp": "// C++ code..."
  }
}
```

---

#### **2. Save Project**
```http
POST /api/project/:id
Content-Type: application/json
```

**Request Body**:
```json
{
  "files": {
    "main.js": "console.log('Updated code');"
  }
}
```

**Response**:
```json
{
  "success": true,
  "project": {
    "id": "default",
    "files": { ... }
  }
}
```

---

#### **3. Execute Code**
```http
POST /api/execute
Content-Type: application/json
```

**Request Body**:
```json
{
  "code": "print('Hello World')",
  "language": "python",
  "fileName": "main.py",
  "input": "optional stdin input"
}
```

**Response** (Success):
```json
{
  "success": true,
  "output": "Hello World\n",
  "error": "",
  "language": "python",
  "timestamp": 1234567890
}
```

**Response** (Error):
```json
{
  "success": false,
  "output": "",
  "error": "SyntaxError: invalid syntax...",
  "language": "python"
}
```

**Supported Languages**: `javascript`, `python`, `java`, `cpp`

---

#### **4. AI Completion**
```http
POST /api/ai/complete
Content-Type: application/json
```

**Request Body** (Code Review Mode):
```json
{
  "code": "function add(a, b) { return a + b; }",
  "language": "javascript",
  "filePath": "main.js"
}
```

**Response**:
```json
{
  "suggestion": "• Add input validation\n• Consider using TypeScript\n• Add JSDoc comments",
  "provenance": "gemini-2.0-flash",
  "confidence": 0.9,
  "context": "Code review suggestions"
}
```

**Request Body** (Context-Aware Edit Mode):
```json
{
  "code": "def add(a, b):\n    return a + b",
  "cursorPosition": { "lineNumber": 2, "column": 5 },
  "userPrompt": "add error handling",
  "language": "python",
  "filePath": "main.py"
}
```

**Response**:
```json
{
  "newCode": "def add(a, b):\n    try:\n        return a + b\n    except Exception as e:\n        print(f'Error: {e}')\n        return None",
  "explanation": "Added try-except block to handle errors",
  "provenance": "gemini-2.0-flash",
  "confidence": 0.9
}
```

---

#### **5. Health Check**
```http
GET /health
```

**Response**:
```json
{
  "status": "ok",
  "timestamp": "2025-10-30T12:00:00.000Z"
}
```

---

## 🔌 WebSocket Protocol

### **Connection**
```
ws://localhost:3001/collab?room=<room_id>
```

### **Message Types**

#### **Server → Client: Welcome**
```json
{
  "type": "welcome",
  "roomId": "default",
  "timestamp": 1234567890
}
```

#### **Client → Server: Edit Event**
```json
{
  "type": "edit",
  "content": "console.log('new code');",
  "fileName": "main.js",
  "userId": "user-123",
  "timestamp": 1234567890
}
```

#### **Client → Server: Cursor Event**
```json
{
  "type": "cursor",
  "userId": "user-123",
  "lineNumber": 5,
  "column": 10,
  "fileName": "main.js"
}
```

#### **Broadcast Behavior**
- Server receives message from Client A
- Server broadcasts to all clients in the same room **except** Client A
- All other clients receive the update instantly

---

## 💻 Supported Languages

| Language | Execution Environment | Requirements | File Extension |
|----------|----------------------|--------------|----------------|
| **JavaScript** | In-browser (sandboxed iframe) | None (built-in) | `.js` |
| **Python** | Server-side (child process) | Python 3.x | `.py` |
| **Java** | Server-side (javac + java) | Java JDK 11+ | `.java` |
| **C++** | Server-side (g++ compiler) | g++/MinGW | `.cpp` |

### **Adding New Languages**

To add support for a new language (e.g., Ruby, Go):

1. **Server-side** (`server/index.js`): Add a new case in the `/api/execute` endpoint
2. **Client-side** (`client/src/App.jsx`): Add the language to `languageMap`
3. **Monaco Editor**: Monaco supports 100+ languages out of the box

---

## ⚙ Configuration

### **Environment Variables**

Create a `.env` file in the **root directory**:

```env
# === REQUIRED ===
GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# === OPTIONAL ===
PORT=3001
NODE_ENV=development

# Custom Paths (if not in system PATH)
PYTHON_PATH=C:\Python311\python.exe
JAVA_PATH=C:\Program Files\Java\jdk-17\bin\javac.exe
JAVA_RUNTIME_PATH=C:\Program Files\Java\jdk-17\bin\java.exe
CPP_COMPILER_PATH=C:\MinGW\bin\g++.exe
```

### **Port Configuration**

**Server Port** (default: 3001):
- Change in `.env`: `PORT=5000`

**Client Port** (default: 5173):
- Change in `client/vite.config.js`:
```js
export default defineConfig({
  server: { port: 3000 }
})
```

- Update WebSocket URL in `client/src/CollabClient.js`:
```js
const WS_URL = 'ws://localhost:5000'; // Match server port
```

---

## 🐛 Troubleshooting

### **Problem: "Configure GEMINI_API_KEY" message in output**

**Solution**:
1. Check that `.env` file exists in the **root directory** (not in `client/` or `server/`)
2. Verify the API key is correct (no extra spaces)
3. Restart the server after adding the key
4. Get a new key from https://aistudio.google.com/app/apikey

---

### **Problem: Python/Java/C++ code doesn't execute**

**Solution**:
1. Verify the language runtime is installed:
   ```cmd
   python --version
   java -version
   g++ --version
   ```

2. If installed but not in PATH, add explicit paths to `.env`:
   ```env
   PYTHON_PATH=C:\Python311\python.exe
   JAVA_PATH=C:\Program Files\Java\jdk-17\bin\javac.exe
   CPP_COMPILER_PATH=C:\MinGW\bin\g++.exe
   ```

3. Check server logs for detailed error messages

---

### **Problem: WebSocket connection failed**

**Solution**:
1. Ensure the server is running (`node index.js`)
2. Check that port 3001 is not blocked by firewall
3. Verify WebSocket URL in `client/src/CollabClient.js` matches server port
4. Check browser console for connection errors (F12)

---

### **Problem: "Cannot find module" errors**

**Solution**:
1. Delete `node_modules` folders:
   ```cmd
   rmdir /s /q client\node_modules
   rmdir /s /q server\node_modules
   ```

2. Reinstall dependencies:
   ```cmd
   cd server && npm install
   cd ..\client && npm install
   ```

---

### **Problem: Code changes not syncing across tabs**

**Solution**:
1. Check that both tabs are using the same room ID (default: `default`)
2. Verify WebSocket connection status in browser console (F12)
3. Restart the server
4. Hard refresh browser (Ctrl+Shift+R)

---

### **Problem: AI responses are slow or timeout**

**Solution**:
1. Check your internet connection
2. Verify Gemini API quota hasn't been exceeded
3. Try again after a few minutes (free tier may have rate limits)
4. Check server logs for API errors

---

## 🤝 Contributing

This is a college project, but contributions are welcome! Here's how you can help:

### **Ideas for Enhancements**
- [ ] Add user authentication (login/logout)
- [ ] Implement file tree navigator
- [ ] Add more languages (Ruby, Go, Rust)
- [ ] Persistent storage (database instead of in-memory)
- [ ] Video/audio chat integration
- [ ] Code sharing via unique URLs
- [ ] Syntax error highlighting
- [ ] Code formatting (Prettier integration)
- [ ] Themes (light mode, custom themes)
- [ ] Export code to GitHub Gist

### **Development Workflow**
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

```
MIT License

Copyright (c) 2025 CodeCollabAI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS, FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Troubleshooting](#-troubleshooting) section
2. Review server logs for error messages
3. Check browser console (F12) for client-side errors
4. Verify all prerequisites are installed
5. Ensure `.env` is configured correctly

---

## 🎓 Project Info

- **Type**: College Project
- **Purpose**: Educational demonstration of full-stack web development
- **Technologies**: MERN-adjacent stack (React, Node.js, Express, WebSocket)
- **AI Integration**: Google Gemini 2.0 Flash (Free Tier)
- **Development Time**: 5 days

---

## 🌟 Acknowledgments

- **Monaco Editor** - Microsoft's excellent code editor
- **Google Gemini** - Free AI API for code assistance
- **Vite** - Lightning-fast build tool
- **WebSocket (ws)** - Real-time communication library
- **Express.js** - Minimalist web framework

---

<div align="center">

**Made with ❤️ for collaborative coding**

⭐ Star this repo if you find it useful!

</div>
