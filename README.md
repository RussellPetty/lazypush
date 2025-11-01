# lazypush 🚀

**AI-powered git workflow** - Interactive file selection, smart commit messages, and automatic push.

Stop writing commit messages manually. Let AI analyze your changes and generate meaningful commit messages that actually describe what you did.

## ✨ Features

- **Interactive file selection** - Visual diff preview with fzf multi-select
- **AI-generated commit messages** - Smart, conventional commit format
- **Three workflow modes** - Interactive, semi-auto, or full-auto
- **Auto git init** - Initializes repository if needed
- **Smart upstream handling** - Automatically sets up remote tracking
- **Multi-provider AI** - OpenAI, Anthropic, Google, xAI, or Ollama (local)
- **Privacy-first** - Use Ollama for completely local, offline operation

## 🚀 Installation

### NPM (Recommended)

```bash
npm install -g lazypush
```

### Requirements

- **Node.js** 18+ (required)
- **git** (obviously!)
- **fzf** (optional, for interactive mode) - install via your package manager:
  ```bash
  # macOS
  brew install fzf

  # Ubuntu/Debian
  sudo apt install fzf

  # Arch Linux
  sudo pacman -S fzf

  # Fedora
  sudo dnf install fzf
  ```

## 📝 Setup

Run the setup wizard to configure your AI provider:

```bash
lazypush setup
```

### Setup Process

The setup wizard will guide you through:

**Step 1: Choose your AI provider**
- OpenAI (GPT-5 Nano)
- Anthropic (Claude 4.5 Haiku)
- Google (Gemini 2.5 Flash)
- xAI (Grok 4 Fast)
- Ollama (Local models - completely private)

**Step 2: Provider-specific setup**

For **Ollama** (special handling):
- Automatically checks if Ollama is installed
- Offers to install Ollama if not found
- Starts the Ollama service if not running
- Shows curated list of small models optimized for commit messages:
  - qwen2.5:0.5b (397 MB) - Smallest, fastest
  - qwen2.5-coder:1.5b (1.0 GB) - Code-focused
  - llama3.2:1b (1.3 GB) - Balanced quality/speed
  - qwen2.5:3b (1.9 GB) - Better accuracy
  - llama3.2:3b (2.0 GB) - High quality
- Downloads your selected model with progress display

For **Cloud Providers** (OpenAI, Anthropic, Google, xAI):
- Securely prompts for your API key
- Only shows the last 4 characters while typing
- Stores encrypted in `~/.lazypush-config.json` (permissions: 600)

**Step 3: Shell Integration**
- Automatically detects your shell (Zsh/Bash/Fish)
- Adds the `lazypush` function to your shell config
- Handles custom ZDOTDIR for Zsh users
- Attempts to reload your shell configuration

**Step 4: Completion**
- Shows usage examples
- Confirms successful installation

After setup, restart your terminal or run:
```bash
source ~/.zshrc  # or ~/.bashrc
```

## 💡 Usage

### Interactive Mode (Recommended)

```bash
lazypush
```

This will:
1. Show all uncommitted files in fzf
2. Let you select files with Space (multi-select)
3. Show live diff preview for each file
4. Generate AI commit message from selected changes
5. Ask for confirmation before pushing

### Semi-Auto Mode

```bash
lazypush .
```

- Auto-selects **all** uncommitted files
- Generates AI commit message
- **Asks for confirmation** before pushing

### Full-Auto Mode

```bash
lazypush !
```

- Auto-selects **all** uncommitted files
- Generates AI commit message
- **Immediately pushes** without confirmation
- Perfect for quick iterations and trusted changes

## 🔧 How It Works

1. **File Selection**
   - Scans for uncommitted files (staged and unstaged)
   - Interactive mode uses fzf for visual selection
   - Auto modes select all files

2. **Staging**
   - Stages your selected files with `git add`

3. **AI Message Generation**
   - Gets the diff of staged changes
   - Sends to your configured AI provider
   - Receives a concise, conventional commit message

4. **Commit**
   - Shows you the generated message and file list
   - Asks for confirmation (unless using `!` mode)
   - Creates the commit

5. **Push**
   - Pushes to remote repository
   - Automatically sets upstream branch if needed
   - Handles first-time push scenarios

## 📋 Examples

### Basic workflow
```bash
# Make some changes to your code
vim src/app.js

# Run lazypush interactively
lazypush

# Select files in fzf (Space to select, Enter to confirm)
# Review the AI-generated commit message
# Confirm and push
```

### Quick commit all changes
```bash
# Changed multiple files
lazypush .

# Reviews all changes, asks for confirmation
```

### Rapid iteration mode
```bash
# Working on a feature branch, want fast commits
lazypush !

# Auto-commits and pushes everything immediately
```

## 🔒 Privacy & Security

- **API keys** stored locally in `~/.lazypush-config.json` with 600 permissions (owner-only)
- **No telemetry** - your data only goes to your chosen AI provider
- **Local option** - Use Ollama to keep everything on your machine
- **Open source** - Audit the code yourself

## 🎯 AI Provider Comparison

| Provider | Model | Speed | Cost | Privacy |
|----------|-------|-------|------|---------|
| OpenAI | GPT-5 Nano | Fast | $ | Cloud |
| Anthropic | Claude 4.5 Haiku | Fast | $ | Cloud |
| Google | Gemini 2.5 Flash | Very Fast | Free tier | Cloud |
| xAI | Grok 4 Fast | Fast | $ | Cloud |
| Ollama | Local models | Fast (local) | Free | 100% Private |

**Recommendation**: Start with Ollama `qwen2.5-coder:1.5b` for free, private, and fast commit messages.

## 🛠️ Configuration

Configuration is stored in `~/.lazypush-config.json`:

```json
{
  "provider": "ollama",
  "model": "qwen2.5-coder:1.5b",
  "apiKey": "local"
}
```

To reconfigure, simply run `lazypush setup` again.

## 🔍 Troubleshooting

### "fzf not found" error

Install fzf via your package manager, or use auto-select modes:
```bash
lazypush .   # or lazypush !
```

### "Config not found"

Run the setup:
```bash
lazypush setup
```

### "Ollama service not running"

Start Ollama manually:
```bash
ollama serve
```

Or the setup will attempt to start it automatically.

### "No remote repository configured"

lazypush will commit successfully but won't push. Add a remote:
```bash
git remote add origin <your-repo-url>
```

Then run lazypush again.

### Shell integration not working

Manually source the lazypush script:
```bash
# Find your installation
npm list -g lazypush

# Add to your ~/.zshrc or ~/.bashrc:
source /path/to/node_modules/lazypush/lazypush.sh
```

## 🤝 Contributing

Issues and pull requests welcome at [github.com/RussellPetty/lazypush](https://github.com/RussellPetty/lazypush)

## 📄 License

MIT

## 🙏 Acknowledgments

Powered by state-of-the-art language models from OpenAI, Anthropic, Google, xAI, and Ollama.

---

**Made with ❤️ by developers who are tired of writing "fix typo" commits**
