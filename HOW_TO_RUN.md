# 🚀 How to Run This Extension

## Prerequisites Check

Before running, ensure you have:

1. ✅ **Node.js 18+** - Check: `node --version`
2. ✅ **VS Code** - Latest version
3. ✅ **Ollama** - Check: `ollama --version`

---

## Step 1: Install Ollama & Model (5 minutes)

### macOS
```bash
# Install Ollama
brew install ollama

# Start Ollama service (in a terminal, keep it running)
ollama serve
```

### In a new terminal, pull the model
```bash
# This downloads ~4GB, may take a few minutes
ollama pull deepseek-coder:6.7b

# Verify model is installed
ollama list
# You should see: deepseek-coder:6.7b
```

---

## Step 2: Build the Extension (1 minute)

```bash
# Navigate to project folder
cd /Users/revtiramantripathi/Desktop/cursor

# Install dependencies
npm install

# Compile TypeScript to JavaScript
npm run compile

# Verify compilation succeeded (no errors)
```

---

## Step 3: Run the Extension (30 seconds)

### Method 1: Using VS Code UI
1. Open the project folder in VS Code
2. Press **F5** (or Run → Start Debugging)
3. A new "Extension Development Host" window opens
4. Extension is now active! ✅

### Method 2: Using Command Palette
1. Open Command Palette (Cmd+Shift+P)
2. Type: "Debug: Start Debugging"
3. Select "Run Extension"

---

## Step 4: Test the Extension (1 minute)

### Create a test file
In the Extension Development Host window:

1. Create new file: `test.js`
2. Add this code:
```javascript
function add(a, b) {
  return a + b;
}
```

3. **Select** the entire function
4. Press **Cmd+K**
5. Enter instruction: `add JSDoc comments`
6. Wait a few seconds
7. Your code updates automatically! 🎉

---

## More Test Examples

### Test 2: Error Handling
```javascript
// Select this function
function divide(a, b) {
  return a / b;
}
```
**Instruction**: `add error handling for division by zero`

### Test 3: Modern Syntax
```javascript
// Select this function
function greet(name) {
  return "Hello, " + name;
}
```
**Instruction**: `use template literals`

### Test 4: Async Conversion
```javascript
// Select this function
function fetchData() {
  return fetch('https://api.example.com')
    .then(res => res.json())
    .then(data => data);
}
```
**Instruction**: `convert to async/await`

### Test 5: Type Safety
```javascript
// Select this function
function multiply(a, b) {
  return a * b;
}
```
**Instruction**: `add parameter type validation`

---

## Troubleshooting

### "Ollama is not running"

**Check if Ollama is running:**
```bash
curl http://localhost:11434/api/tags
```

**If not running:**
```bash
ollama serve
```
Keep this terminal open.

---

### "Model is not available"

**Check installed models:**
```bash
ollama list
```

**If deepseek-coder is missing:**
```bash
ollama pull deepseek-coder:6.7b
```

---

### "Extension not activating"

**Check VS Code Output panel:**
1. View → Output
2. Select "Extension Host" from dropdown
3. Look for errors

**Or check Debug Console:**
1. View → Debug Console
2. Look for activation errors

---

### "Compilation errors"

**Re-run compilation:**
```bash
npm run compile
```

**If errors persist:**
```bash
# Clean and reinstall
rm -rf node_modules out
npm install
npm run compile
```

---

### "Request timed out"

The model may be too slow for your hardware.

**Try a smaller model:**
```bash
ollama pull deepseek-coder:1.3b
```

**Update VS Code settings:**
1. Open Settings (Cmd+,)
2. Search: "cursor-like-editor"
3. Change model to: `deepseek-coder:1.3b`

---

## Development Mode

### Watch Mode (Auto-compile on changes)
```bash
npm run watch
```
Now any changes to TypeScript files auto-compile.

### Reload Extension After Changes
In Extension Development Host:
- Press **Cmd+R** (or Cmd+Shift+P → "Developer: Reload Window")

---

## Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Run Extension | F5 |
| Stop Extension | Shift+F5 |
| Reload Extension Window | Cmd+R |
| Edit with AI | Cmd+K |
| Command Palette | Cmd+Shift+P |

---

## Configuration

Access settings in VS Code:

1. Open Settings (Cmd+,)
2. Search: "cursor-like-editor"

**Available settings:**
- `cursor-like-editor.ollamaUrl` - Default: `http://localhost:11434`
- `cursor-like-editor.model` - Default: `deepseek-coder:6.7b`

---

## Verifying Everything Works

### 1. Ollama is running
```bash
curl http://localhost:11434/api/tags
# Should return JSON with models list
```

### 2. Model is available
```bash
ollama list | grep deepseek-coder
# Should show: deepseek-coder:6.7b
```

### 3. Extension compiled
```bash
ls out/extension.js
# Should show: out/extension.js
```

### 4. Extension activates
- Press F5
- Check bottom-right for notification: "AI Editor ready"

---

## Quick Start Checklist

- [ ] Ollama installed (`brew install ollama`)
- [ ] Ollama running (`ollama serve`)
- [ ] Model pulled (`ollama pull deepseek-coder:6.7b`)
- [ ] Dependencies installed (`npm install`)
- [ ] Project compiled (`npm run compile`)
- [ ] Extension launched (F5)
- [ ] Test file created
- [ ] Code selected
- [ ] Cmd+K pressed
- [ ] Instruction entered
- [ ] Code updated ✅

---

## Success! 🎉

If you've completed all steps, you now have a working Cursor-like AI code editor!

**Next steps:**
- Try different edit instructions
- Experiment with various code types
- Read SUMMARY.md for architecture details
- Extend with new features

---

## Getting Help

**Check documentation:**
- `README.md` - Full documentation
- `QUICKSTART.md` - Quick start
- `SUMMARY.md` - Implementation details
- `CHECKLIST.md` - Feature checklist

**Debug steps:**
1. Check Ollama is running
2. Check model is pulled
3. Check compilation succeeded
4. Check VS Code Output panel
5. Check Debug Console

---

## Ready to Code! 🚀

Your AI-powered code editor is now ready.

Press **Cmd+K** in any file and start editing with natural language!
