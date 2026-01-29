# Cursor-Like AI Editor

A production-quality VS Code extension that brings **true Cursor-style** AI-powered code editing to your editor using local LLMs via Ollama.

## Overview

This extension implements **authentic Cursor-like AI code editing** functionality with:
- **🎯 Inline Diff Preview**: See changes as ghost text before accepting
- **⚡ Streaming Responses**: Real-time AI feedback as it thinks
- **✅ Accept/Reject Workflow**: Tab to accept, Esc to reject
- **🎨 Visual Decorations**: Cursor-style highlighting and ghost text
- **🔒 Safety**: Clear intent detection prevents unintended modifications
- **🏠 Privacy**: Runs completely locally using Ollama
- **🔧 Extensibility**: Clean architecture ready for future features

## Features

### ✨ AI Code Editing (Cmd+K) - True Cursor Experience

Select code and press `Cmd+K` to edit it using natural language:

**The Cursor-like workflow:**
1. Select code → Press `Cmd+K`
2. Enter instruction (inline input)
3. **See AI suggestions stream in real-time** ⚡
4. **Preview changes as ghost text** 👻
5. **Tab to accept** ✅ or **Esc to reject** ❌
6. Changes applied with full undo support

**Example instructions:**
- "add error handling"
- "convert to async/await"
- "add TypeScript types"
- "refactor to use map instead of forEach"
- "add JSDoc comments"

## Prerequisites

1. **Node.js** (v18 or higher)
2. **Ollama** running locally
3. **DeepSeek-Coder model** pulled in Ollama

### Install Ollama and Model

```bash
# Install Ollama (macOS)
brew install ollama

# Start Ollama
ollama serve

# Pull the DeepSeek-Coder model
ollama pull deepseek-coder:6.7b
```

## Installation & Development

### 1. Install Dependencies

```bash
npm install
```

### 2. Compile TypeScript
### Basic Workflow (Cursor-style!)

1. **Select code** you want to modify
2. **Press `Cmd+K`**
3. **Enter your instruction** in the inline input
4. **Watch AI stream the response** in real-time ⚡
5. **See the preview** as ghost text
6. **Press `Tab`** to accept ✅ or **`Esc`** to reject ❌

### Keyboard Shortcuts

| Action | Shortcut | Description |
|--------|----------|-------------|
| Edit with AI | `Cmd+K` | Start AI edit on selected code |
| Accept Changes | `Tab` | Accept AI suggestion |
| Reject Changes | `Esc` | Reject AI suggestion |

### Example Workflow

```typescript
// Step 1: Select this code
function calculateTotal(items) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    total += items[i].price;
  }
  return total;
}

// Step 2: Press Cmd+K
// Step 3: Type: "use reduce instead of for loop"
// Step 4: Watch the AI suggestion stream in
// Step 5: See ghost text preview
// Step 6: Press Tab to accept

// Result:
function calculateTotal(items) {
  return items.reduce((total, item) => total + item.price, 0);
}
```

### What Makes This Cursor-Like?

✅ **Inline diff preview** - See changes before accepting  
✅ **Streaming responses** - Real-time AI feedback  
✅ **Ghost text rendering** - Visual preview of changes  
✅ **Accept/Reject workflow** - Tab/Esc to control  
✅ **Context-aware** - Uses surrounding code for better understanding  
✅ **Visual decorations** - Cursor-style highlightinget total = 0;
  for (let i = 0; i < items.length; i++) {
    total += items[i].price;
  }
  return total;
}

// Instruction: "use reduce instead of for loop"

// After:
function calculateTotal(items) {
  return items.reduce((total, item) => total + item.price, 0);
}
```

## Architecture

```
src/
├── extension.ts           # Extension entry point & activation
├── commands/
│   └── edit.ts           # Main Cmd+K edit command logic
├── ai/
│   ├── intent.ts         # Rule-based intent detection
│   ├── prompts.ts        # AI prompt construction
│   └── ollama.ts         # Ollama API client
├── utils/
│   └── editor.ts         # VS Code editor helpers
└── types.ts              # Shared TypeScript types
```

## Configuration

Access via VS Code settings:

- `cursor-like-editor.ollamaUrl`: Ollama API base URL (default: `http://localhost:11434`)
- `cursor-like-editor.model`: Ollama model to use (default: `deepseek-coder:6.7b`)

## Intent Detection

The extension classifies user instructions into categories:

- **EDIT_SINGLE**: Modify selected code ✅ Implemented
- **EDIT_MULTI**: Project-wide changes 🚧 Detected but not implemented
- **EXPLAIN**: Explain code 🚧 Detected but not implemented
- **SEARCH**: Find code 🚧 Detected but not implemented
- **GENERATE**: Create new code 🚧 Detected but not implemented
- **UNKNOWN**: Unclear intent (safely rejected)

For safety, only `EDIT_SINGLE` is currently implemented.

## Safety Features

1. **Intent Validation**: Only processes clear, single-edit intents
2. **Selection Required**: Must select code to edit
3. **Graceful Degradation**: Unknown intents are rejected with helpful messages
4. **Undo Support**: All edits are undoable with Cmd+Z
5. **Local Execution**: No data leaves your machine

## Development

### Project Structure Principles

- **Separation of Concerns**: UI, AI logic, and editor operations are isolated
- **Type Safety**: Full TypeScript with strict mode
- **Error Handling**: Graceful failures with user-friendly messages
- **Testability**: Modular design ready for unit tests

### Key Design Decisions

1. **Rule-Based Intent Detection**: Predictable and fast (no AI needed)
2. **Ollama Integration**: Local, privacy-preserving LLM
3. **Minimal Prompts**: Strict system prompts prevent AI from over-explaining
4. **VS Code Native UI**: No external dependencies for UI

## Troubleshooting

### "Ollama is not running"
- Start Ollama: `ollama serve`
- Verify it's running: `curl http://localhost:11434/api/tags`

### "Model is not available"
- Pull the model: `ollama pull deepseek-coder:6.7b`
- Check available models: `ollama list`

### "Request timed out"
- The model may be too large for your hardware
- Try a smaller model: `ollama pull deepseek-coder:1.3b`
- Update configuration: `cursor-like-editor.model = "deepseek-coder:1.3b"`

### Extension Not Activating
- Check Output panel: View → Output → "Cursor-Like AI Editor"
- Check console: Help → Toggle Developer Tools

## Future Roadmap

- [ ] Chat interface for code discussions
- [ ] Multi-file/project-wide edits
- [ ] Diff preview before applying changes
- [ ] Code explanation mode
- [ ] RAG integration for codebase context
- [ ] Test generation
- [ ] Commit message generation

## Contributing

This is a foundational implementation designed for extension. Key areas for contribution:
- Additional intent handlers
- Improved prompt engineering
- Better error recovery
- Performance optimizations
- UI enhancements

## License

MIT

## Credits

Inspired by Cursor's AI code editing capabilities, implemented as an open-source VS Code extension using local LLMs.
