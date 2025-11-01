# lazypush Onboarding Flow Documentation

This document describes the complete onboarding experience for lazypush, from installation to first use.

## Installation

```bash
npm install -g lazypush
```

## First Run: `lazypush setup`

When users run `lazypush setup` for the first time, they experience the following flow:

### Step 1: Welcome Screen

```
🚀 lazypush Setup - AI-powered git workflow

Choose your AI provider:
1. OpenAI (GPT-5 Nano)
2. Anthropic (Claude 4.5 Haiku)
3. Google (Gemini 2.5 Flash)
4. xAI (Grok 4 Fast)
5. Ollama (Local models)

Enter 1, 2, 3, 4, or 5:
```

### Step 2: Provider-Specific Setup

#### For Ollama (Option 5)

**2a. Ollama Installation Check**
```
Checking Ollama installation...
✓ Ollama is installed
```

Or if not installed:
```
✗ Ollama is not installed

Would you like to install Ollama now? (y/n):
```

If user says yes:
```
📦 Installing Ollama...
This may take a few minutes.

Downloading...
Installing...
Configuring...
Finalizing...

✅ Ollama installed successfully!
🚀 Starting Ollama service...
```

**2b. Ollama Service Check**
```
Connecting to Ollama...
```

If service not running, automatically starts it.

**2c. Model Selection**

If no models installed:
```
📚 No models found. Let's install one!

Recommended small models for commit message generation:
1. qwen2.5:0.5b            (397 MB) - Smallest, fastest (0.5B params)
2. qwen2.5-coder:1.5b      (1.0 GB) - Code-focused, very fast (1.5B params)
3. llama3.2:1b             (1.3 GB) - Balanced quality/speed (1B params)
4. qwen2.5:3b              (1.9 GB) - Better accuracy (3B params)
5. llama3.2:3b             (2.0 GB) - High quality (3B params)

Select a model to install (1-5):
```

After selection:
```
📥 Downloading qwen2.5-coder:1.5b...
This may take a few minutes depending on your connection.

[Live download progress from Ollama]

✅ Model qwen2.5-coder:1.5b installed successfully!
```

If models already installed:
```
✓ Available models:
1. qwen2.5-coder:1.5b
2. llama3.2:3b

Enter model number:
```

#### For Cloud Providers (Options 1-4)

**2a. API Key Entry**
```
Enter your OPENAI API key: ****************************abc1
```

Features:
- Password-style input (shows last 4 characters only)
- Supports paste (handles multiple characters at once)
- Backspace support with visual feedback
- Ctrl+C to cancel

### Step 3: Configuration Save

```
✅ Config saved to /home/user/.lazypush-config.json
```

The config file structure:
```json
{
  "provider": "ollama",
  "model": "qwen2.5-coder:1.5b",
  "apiKey": "local"
}
```

Permissions: `600` (owner read/write only)

### Step 4: Shell Integration

```
📝 Shell Integration Setup
lazypush can integrate with your shell to add the `lazypush` command.

Adding lazypush integration to /home/user/.zshrc...
```

**Shell Detection:**
- Zsh: Uses `$ZDOTDIR/.zshrc` or `~/.zshrc`
- Bash: Uses `~/.bashrc`
- Fish: Uses `~/.config/fish/config.fish`

**Integration Added:**
```bash
# lazypush - AI-powered git commit and push
if [ -f "/path/to/lazypush.sh" ]; then
    source "/path/to/lazypush.sh"
fi
```

### Step 5: Shell Reload

```
🔄 Reloading shell configuration...
✅ Configuration reloaded!
lazypush is now active in your current shell.
```

Or if reload fails:
```
⚠️  Couldn't auto-reload. Please run: source ~/.zshrc
   Or restart your terminal.
```

### Step 6: Completion Message

```
🎉 Setup complete! You can now use lazypush

Usage:
  lazypush      - Interactive file selection with fzf
  lazypush .    - Auto-select all files, confirm before push
  lazypush !    - Auto-select all and push immediately

Features:
  • Interactive file selection with live diff preview
  • AI-generated commit messages from your changes
  • Automatic git init if not initialized
  • Smart upstream branch handling
```

## First Use: `lazypush`

After setup, when user runs `lazypush` in a git repository:

### Interactive Mode

```bash
lazypush
```

**Flow:**
1. Checks if git is initialized → auto-initializes if needed
2. Scans for uncommitted files
3. Opens fzf with:
   - Multi-select (Space to toggle)
   - Live diff preview on the right
   - All staged and unstaged files
4. User selects files
5. Stages selected files
6. Shows "Generating commit message with AI..."
7. Displays commit message and file list:
   ```
   ═══════════════════════════════════════════
   Commit Message:
   ───────────────────────────────────────────
   feat: Add interactive file selection with fzf
   ═══════════════════════════════════════════

   Files to be committed:
     ✓ src/lazypush.sh
     ✓ README.md
   ═══════════════════════════════════════════

   Proceed with commit and push? [y/N]:
   ```
8. User confirms
9. Commits with AI-generated message
10. Pushes to remote (sets upstream if needed)
11. Shows success message:
    ```
    Committing...
    Pushing to remote...
    Setting upstream branch...
    ✓ Changes committed and pushed successfully!
    ```

### Semi-Auto Mode

```bash
lazypush .
```

Same flow but auto-selects all files, still asks for confirmation.

### Full-Auto Mode

```bash
lazypush !
```

Same flow but auto-selects all files and skips confirmation, pushes immediately.

## Comparison: Terminal Buddy vs lazypush Onboarding

| Feature | Terminal Buddy | lazypush |
|---------|----------------|----------|
| **Setup Command** | `termbuddy setup` | `lazypush setup` |
| **Provider Selection** | ✅ Identical 5 options | ✅ Identical 5 options |
| **Ollama Auto-Install** | ✅ Yes | ✅ Yes |
| **Ollama Model Curation** | ✅ 5 curated models | ✅ Same 5 models |
| **API Key Security** | ✅ Last 4 chars visible | ✅ Last 4 chars visible |
| **Config File** | `~/.rose-config.json` | `~/.lazypush-config.json` |
| **Config Permissions** | 600 | 600 |
| **Help Docs Generation** | ✅ Yes (20+ commands) | ❌ Not needed |
| **Shell Integration** | ✅ Yes (`::` and `:::`) | ✅ Yes (`lazypush` function) |
| **Shell Reload** | ✅ Attempts auto-reload | ✅ Attempts auto-reload |
| **ZDOTDIR Support** | ✅ Yes | ✅ Yes |
| **Completion Message** | ✅ Usage examples | ✅ Usage examples |
| **Branding** | Terminal Buddy | lazypush |

## Key Differences

1. **Scope**: Terminal Buddy is a full terminal assistant, lazypush is git-focused
2. **Help Docs**: Terminal Buddy generates help docs for common commands, lazypush doesn't need this
3. **Config Files**: Different names to avoid conflicts
4. **Shell Integration**: Terminal Buddy adds `::` syntax, lazypush adds `lazypush` function
5. **Focus**: Terminal Buddy is for command generation, lazypush is for git workflow

## Success Criteria

After successful onboarding, users should be able to:
- ✅ Run `lazypush` in any git repository
- ✅ See interactive file selection (if fzf installed)
- ✅ Get AI-generated commit messages
- ✅ Push to remote automatically
- ✅ Use all three modes (interactive, semi-auto, full-auto)
- ✅ Reconfigure with `lazypush setup` anytime

## Troubleshooting Built Into Onboarding

1. **Ollama not installed** → Offers to install
2. **Ollama not running** → Auto-starts service
3. **No models installed** → Shows curated list and downloads
4. **Shell config doesn't exist** → Creates it
5. **Can't reload shell** → Shows manual instructions
6. **Git not initialized** → Auto-initializes on first use
7. **No remote configured** → Commits successfully, warns about no push
8. **No upstream branch** → Auto-sets upstream on push
