#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const os = require('os');

const CONFIG_PATH = path.join(os.homedir(), '.lazypush-config.json');

function getSystemPrompt() {
  return `You are a commit message generator.
Your job is to review git diffs and generate concise, descriptive commit messages.

IMPORTANT RULES:
- Output ONLY the commit message text
- NO markdown, NO code fences, NO extra explanations
- Use conventional commit format when appropriate (feat:, fix:, docs:, etc.)
- Keep it under 72 characters for the first line
- Be specific about what changed and why
- Use present tense ("Add feature" not "Added feature")

Examples:
feat: Add user authentication with JWT
fix: Resolve memory leak in image processor
docs: Update API documentation for v2.0
refactor: Simplify database query logic`;
}

async function callOpenAI(apiKey, model, messages) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.3,
      max_tokens: 200
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || `API error: ${response.status} ${JSON.stringify(data)}`);
  }

  if (!data.choices || !data.choices[0]) {
    throw new Error(`Unexpected API response: ${JSON.stringify(data)}`);
  }

  return data.choices[0].message.content;
}

async function callAnthropic(apiKey, model, messages) {
  // Convert messages format
  const systemMsg = messages.find(m => m.role === 'system');
  const userMessages = messages.filter(m => m.role !== 'system');

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model,
      system: systemMsg ? systemMsg.content : getSystemPrompt(),
      messages: userMessages,
      max_tokens: 200,
      temperature: 0.3
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || `API error: ${response.status} ${JSON.stringify(data)}`);
  }

  if (!data.content || !data.content[0]) {
    throw new Error(`Unexpected API response: ${JSON.stringify(data)}`);
  }

  return data.content[0].text;
}

async function callGoogle(apiKey, model, messages) {
  // Combine all messages into one prompt for Gemini
  const systemMsg = messages.find(m => m.role === 'system');
  const userMsg = messages.find(m => m.role === 'user');

  const prompt = systemMsg ? `${systemMsg.content}\n\n${userMsg.content}` : userMsg.content;

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      contents: [{
        parts: [{ text: prompt }]
      }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 200
      }
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || `API error: ${response.status} ${JSON.stringify(data)}`);
  }

  if (!data.candidates || !data.candidates[0]) {
    throw new Error(`No candidates in response: ${JSON.stringify(data)}`);
  }

  const candidate = data.candidates[0];

  // Check for parts in content
  if (candidate.content && candidate.content.parts && candidate.content.parts[0]) {
    return candidate.content.parts[0].text;
  }

  // Check for text directly in candidate
  if (candidate.text) {
    return candidate.text;
  }

  throw new Error(`Cannot extract text from response: ${JSON.stringify(data)}`);
}

async function callOllama(apiKey, model, messages) {
  // Convert messages to Ollama format
  const systemMsg = messages.find(m => m.role === 'system');
  const userMessages = messages.filter(m => m.role !== 'system');

  const response = await fetch('http://localhost:11434/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      messages: [
        ...(systemMsg ? [{ role: 'system', content: systemMsg.content }] : []),
        ...userMessages
      ],
      stream: false,
      options: {
        temperature: 0.3,
        num_predict: 200
      }
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || `Ollama API error: ${response.status} ${JSON.stringify(data)}`);
  }

  if (!data.message || !data.message.content) {
    throw new Error(`Unexpected Ollama response: ${JSON.stringify(data)}`);
  }

  return data.message.content;
}

async function callGrok(apiKey, model, messages) {
  // Grok API is OpenAI-compatible
  const response = await fetch('https://api.x.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.3,
      max_tokens: 200
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || `API error: ${response.status} ${JSON.stringify(data)}`);
  }

  if (!data.choices || !data.choices[0]) {
    throw new Error(`Unexpected API response: ${JSON.stringify(data)}`);
  }

  return data.choices[0].message.content;
}

async function main() {
  const args = process.argv.slice(2);
  const userRequest = args.join(' ');

  if (!userRequest) {
    console.error('Usage: lazypush-generate <your request>');
    console.error('Run "lazypush setup" first to configure.');
    process.exit(1);
  }

  // Load config
  if (!fs.existsSync(CONFIG_PATH)) {
    console.error('Config not found. Run "lazypush setup" first.');
    process.exit(1);
  }

  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));

  const messages = [
    { role: 'system', content: getSystemPrompt() },
    { role: 'user', content: userRequest }
  ];

  let result;
  try {
    switch (config.provider) {
      case 'openai':
        result = await callOpenAI(config.apiKey, config.model, messages);
        break;
      case 'anthropic':
        result = await callAnthropic(config.apiKey, config.model, messages);
        break;
      case 'google':
        result = await callGoogle(config.apiKey, config.model, messages);
        break;
      case 'grok':
        result = await callGrok(config.apiKey, config.model, messages);
        break;
      case 'ollama':
        result = await callOllama(config.apiKey, config.model, messages);
        break;
      default:
        throw new Error(`Unknown provider: ${config.provider}`);
    }

    // Clean up response
    result = result.trim();
    // Remove markdown code fences if present
    result = result.replace(/^```(?:.*?)?\n?/gm, '').replace(/\n?```$/gm, '');
    // Remove quotes if the AI wrapped it
    result = result.replace(/^["']|["']$/g, '');

    console.log(result);
  } catch (error) {
    console.error('Error calling AI:', error.message);
    process.exit(1);
  }
}

main();
