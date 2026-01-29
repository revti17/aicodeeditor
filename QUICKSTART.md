# Quick Start Guide

## Setup (5 minutes)

### 1. Install Ollama & Model

```bash
# macOS
brew install ollama

# Start Ollama service
ollama serve

# In a new terminal, pull the model (this may take a few minutes)
ollama pull deepseek-coder:6.7b
```

### 2. Install Extension Dependencies

```bash
cd /Users/revtiramantripathi/Desktop/cursor
npm install
```

### 3. Compile & Run

```bash
# Compile TypeScript
npm run compile

# Or run in watch mode (auto-recompile on changes)
npm run watch
```

### 4. Test the Extension

1. Open VS Code in the project folder
2. Press `F5` to launch Extension Development Host
3. In the new window, open any code file
4. Select some code
5. Press `Cmd+K`
6. Enter an instruction like "add comments"
7. Watch the AI edit your code!

## Example Test

Create a test file `test.js`:

```javascript
function add(a, b) {
  return a + b;
}

function multiply(a, b) {
  return a * b;
}
```

Select the `add` function, press `Cmd+K`, and try:
- "add JSDoc comments"
- "add parameter validation"
- "convert to arrow function"

## Troubleshooting

**Extension not activating?**
- Check the Debug Console (View → Debug Console) for errors
- Make sure TypeScript compiled successfully (`npm run compile`)

**Ollama not connecting?**
```bash
# Test Ollama is running
curl http://localhost:11434/api/tags

# Should return a list of installed models
```

**Model not found?**
```bash
# List installed models
ollama list

# Pull the model if missing
ollama pull deepseek-coder:6.7b
```

## Project Structure

```
cursor/
├── src/
│   ├── extension.ts          # Entry point
│   ├── types.ts              # Type definitions
│   ├── commands/
│   │   └── edit.ts          # Cmd+K command
│   ├── ai/
│   │   ├── intent.ts        # Intent detection
│   │   ├── prompts.ts       # AI prompts
│   │   └── ollama.ts        # Ollama client
│   └── utils/
│       └── editor.ts        # VS Code helpers
├── out/                      # Compiled JavaScript
├── package.json              # Extension manifest
└── tsconfig.json            # TypeScript config
```

## Development Workflow

1. Make changes to TypeScript files in `src/`
2. If using watch mode: changes auto-compile
3. If not: run `npm run compile`
4. Reload extension window: Press `Cmd+R` in Extension Development Host
5. Test your changes

## Next Steps

- Try different edit instructions
- Modify prompts in `src/ai/prompts.ts`
- Adjust intent detection in `src/ai/intent.ts`
- Add new commands in `src/commands/`
- Implement chat, multi-file edits, or other features

Enjoy coding with AI! 🚀
