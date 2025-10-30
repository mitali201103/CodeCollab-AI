const API_BASE = '/api';

export async function loadProject(projectId) {
  const response = await fetch(`${API_BASE}/project/${projectId}`);
  if (!response.ok) {
    throw new Error('Failed to load project');
  }
  return response.json();
}

export async function saveProject(projectId, files) {
  const response = await fetch(`${API_BASE}/project/${projectId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ files }),
  });
  
  if (!response.ok) {
    throw new Error('Failed to save project');
  }
  
  return response.json();
}

export async function getAICompletion(code, cursorPosition, filePath, language, userPrompt = '', contextCode = '') {
  const response = await fetch(`${API_BASE}/ai/complete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      code,
      cursorPosition,
      filePath,
      language,
      userPrompt,
      contextCode,
    }),
  });
  
  if (!response.ok) {
    throw new Error('Failed to get AI completion');
  }
  
  return response.json();
}

export async function executeCode(code, language, fileName, input = '', signal = null) {
  const response = await fetch(`${API_BASE}/execute`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      code,
      language,
      fileName,
      input,
    }),
    signal: signal, // Pass abort signal to fetch
  });
  
  if (!response.ok) {
    throw new Error('Failed to execute code');
  }
  
  return response.json();
}
