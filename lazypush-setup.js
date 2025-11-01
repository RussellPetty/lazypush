#!/usr/bin/env node

const readline = require('readline');
const fs = require('fs');
const { exec } = require('child_process');
const { promisify } = require('util');
const path = require('path');
const os = require('os');

const execAsync = promisify(exec);

const CONFIG_PATH = path.join(os.homedir(), '.lazypush-config.json');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise(resolve => rl.question(prompt, resolve));
}

function questionSecret(prompt) {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    const onData = (char) => {
      char = char.toString();
      switch (char) {
        case '\n':
        case '\r':
        case '\u0004':
          stdin.setRawMode(false);
          stdin.pause();
          stdin.removeListener('data', onData);
          process.stdout.write('\n');
          resolve(hidden);
          break;
        case '\u0003':
          process.exit();
          break;
        case '\u007f': // Backspace
          hidden = hidden.slice(0, -1);
          process.stdout.clearLine();
          process.stdout.cursorTo(0);
          process.stdout.write(prompt);
          // Show only last 4 chars
          if (hidden.length > 4) {
            process.stdout.write('*'.repeat(hidden.length - 4) + hidden.slice(-4));
          } else {
            process.stdout.write(hidden);
          }
          break;
        default:
          // Handle pasting (multiple characters at once)
          hidden += char;
          process.stdout.clearLine();
          process.stdout.cursorTo(0);
          process.stdout.write(prompt);
          // Show only last 4 chars
          if (hidden.length > 4) {
            process.stdout.write('*'.repeat(hidden.length - 4) + hidden.slice(-4));
          } else {
            process.stdout.write(hidden);
          }
          break;
      }
    };

    let hidden = '';
    process.stdout.write(prompt);
    stdin.resume();
    stdin.setRawMode(true);
    stdin.on('data', onData);
  });
}

async function main() {
  console.log('🚀 lazypush Setup - AI-powered git workflow\n');

  // Choose provider
  console.log('Choose your AI provider:');
  console.log('1. OpenAI (GPT-5 Nano)');
  console.log('2. Anthropic (Claude 4.5 Haiku)');
  console.log('3. Google (Gemini 2.5 Flash)');
  console.log('4. xAI (Grok 4 Fast)');
  console.log('5. Ollama (Local models)');

  const choice = await question('\nEnter 1, 2, 3, 4, or 5: ');

  let provider, model, apiKey;
  switch (choice.trim()) {
    case '1':
      provider = 'openai';
      model = 'gpt-5-nano';
      break;
    case '2':
      provider = 'anthropic';
      model = 'claude-haiku-4-5';
      break;
    case '3':
      provider = 'google';
      model = 'gemini-2.5-flash';
      break;
    case '4':
      provider = 'grok';
      model = 'grok-4-fast';
      break;
    case '5':
      provider = 'ollama';

      // Check if Ollama is installed
      console.log('\nChecking Ollama installation...');
      try {
        await execAsync('which ollama');
        console.log('✓ Ollama is installed');
      } catch (error) {
        console.log('✗ Ollama is not installed');
        const installChoice = await question('\nWould you like to install Ollama now? (y/n): ');

        if (installChoice.toLowerCase() !== 'y') {
          console.log('\nOllama is required for this option.');
          console.log('Visit https://ollama.ai to install manually.');
          rl.close();
          process.exit(0);
        }

        console.log('\n📦 Installing Ollama...');
        console.log('This may take a few minutes.\n');
        try {
          // Install Ollama using the official installation script with progress tracking
          const installProcess = exec('curl -fsSL https://ollama.ai/install.sh | sh');

          const installSteps = [
            'Downloading',
            'Installing',
            'Configuring',
            'Finalizing'
          ];

          let currentStep = 0;
          let dots = 0;

          // Show progress animation
          const progressInterval = setInterval(() => {
            dots = (dots + 1) % 4;
            const dotsStr = '.'.repeat(dots) + ' '.repeat(3 - dots);
            process.stdout.write(`\r${installSteps[currentStep]}${dotsStr}`);
          }, 500);

          installProcess.stdout.on('data', (data) => {
            const output = data.toString().toLowerCase();
            // Update step based on output keywords
            if (output.includes('download')) currentStep = 0;
            else if (output.includes('install')) currentStep = 1;
            else if (output.includes('setting up') || output.includes('configur')) currentStep = 2;
            else if (output.includes('done') || output.includes('complete')) currentStep = 3;
          });

          await new Promise((resolve, reject) => {
            installProcess.on('exit', (code) => {
              clearInterval(progressInterval);
              process.stdout.write('\r' + ' '.repeat(50) + '\r'); // Clear progress line
              if (code === 0) {
                resolve();
              } else {
                reject(new Error(`Installation failed with code ${code}`));
              }
            });

            installProcess.on('error', (error) => {
              clearInterval(progressInterval);
              process.stdout.write('\r' + ' '.repeat(50) + '\r');
              reject(error);
            });
          });

          console.log('✅ Ollama installed successfully!');

          // Start Ollama service
          console.log('🚀 Starting Ollama service...');
          await execAsync('ollama serve > /dev/null 2>&1 &');
          await new Promise(resolve => setTimeout(resolve, 2000)); // Wait for service to start
        } catch (installError) {
          console.error('\n❌ Failed to install Ollama:', installError.message);
          console.error('Please install manually from https://ollama.ai');
          rl.close();
          process.exit(1);
        }
      }

      // Check if Ollama is running
      console.log('\nConnecting to Ollama...');
      let isRunning = false;
      try {
        const response = await fetch('http://localhost:11434/api/tags');
        isRunning = response.ok;
      } catch (e) {
        isRunning = false;
      }

      if (!isRunning) {
        console.log('⚠️  Ollama service is not running. Starting it...');
        try {
          exec('ollama serve > /dev/null 2>&1 &');
          await new Promise(resolve => setTimeout(resolve, 3000));
        } catch (e) {
          console.error('❌ Could not start Ollama service');
          console.error('Please run: ollama serve');
          rl.close();
          process.exit(1);
        }
      }

      // Fetch available models from Ollama
      console.log('Fetching available models...');
      try {
        const response = await fetch('http://localhost:11434/api/tags');
        if (!response.ok) {
          throw new Error(`Ollama API returned status ${response.status}`);
        }
        const data = await response.json();

        if (!data.models || data.models.length === 0) {
          // No models installed - offer curated list
          console.log('\n📚 No models found. Let\'s install one!');
          console.log('\nRecommended small models for commit message generation:');

          const recommendedModels = [
            { name: 'qwen2.5:0.5b', size: '397 MB', description: 'Smallest, fastest (0.5B params)' },
            { name: 'qwen2.5-coder:1.5b', size: '1.0 GB', description: 'Code-focused, very fast (1.5B params)' },
            { name: 'llama3.2:1b', size: '1.3 GB', description: 'Balanced quality/speed (1B params)' },
            { name: 'qwen2.5:3b', size: '1.9 GB', description: 'Better accuracy (3B params)' },
            { name: 'llama3.2:3b', size: '2.0 GB', description: 'High quality (3B params)' }
          ];

          recommendedModels.forEach((m, i) => {
            console.log(`${i + 1}. ${m.name.padEnd(25)} (${m.size}) - ${m.description}`);
          });

          const modelChoice = await question('\nSelect a model to install (1-5): ');
          const modelIndex = parseInt(modelChoice.trim()) - 1;

          if (modelIndex < 0 || modelIndex >= recommendedModels.length) {
            console.error('Invalid choice');
            rl.close();
            process.exit(1);
          }

          model = recommendedModels[modelIndex].name;

          console.log(`\n📥 Downloading ${model}...`);
          console.log('This may take a few minutes depending on your connection.\n');

          // Pull the model with progress
          const pullProcess = exec(`ollama pull ${model}`);

          pullProcess.stdout.on('data', (data) => {
            process.stdout.write(data);
          });

          pullProcess.stderr.on('data', (data) => {
            process.stderr.write(data);
          });

          await new Promise((resolve, reject) => {
            pullProcess.on('exit', (code) => {
              if (code === 0) {
                resolve();
              } else {
                reject(new Error(`Model download failed with code ${code}`));
              }
            });
          });

          console.log(`\n✅ Model ${model} installed successfully!`);
          apiKey = 'local';
        } else {
          // Models available - show list
          console.log('\n✓ Available models:');
          data.models.forEach((m, i) => {
            console.log(`${i + 1}. ${m.name}`);
          });

          const modelChoice = await question('\nEnter model number: ');
          const modelIndex = parseInt(modelChoice.trim()) - 1;

          if (modelIndex < 0 || modelIndex >= data.models.length) {
            console.error('Invalid model choice');
            rl.close();
            process.exit(1);
          }

          model = data.models[modelIndex].name;
          apiKey = 'local';
          console.log(`\nSelected model: ${model}`);
        }
      } catch (error) {
        console.error(`\n❌ Error: ${error.message}`);
        rl.close();
        process.exit(1);
      }
      break;
    default:
      console.error('Invalid choice');
      rl.close();
      process.exit(1);
  }

  // Get API key (skip for Ollama)
  if (provider !== 'ollama') {
    apiKey = await questionSecret(`\nEnter your ${provider.toUpperCase()} API key: `);
  }

  // Save config
  const config = { provider, model, apiKey: apiKey.trim() };
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
  fs.chmodSync(CONFIG_PATH, 0o600); // Make it readable only by owner

  console.log(`\n✅ Config saved to ${CONFIG_PATH}`);

  // Shell integration
  console.log('\n📝 Shell Integration Setup');
  console.log('lazypush can integrate with your shell to add the `lazypush` command.\n');

  const shell = process.env.SHELL || '';
  let shellConfigFile = '';
  let shellName = '';

  if (shell.includes('zsh')) {
    shellName = 'Zsh';
    // Check for ZDOTDIR first (common in custom zsh setups)
    const zdotdir = process.env.ZDOTDIR;
    if (zdotdir) {
      shellConfigFile = path.join(zdotdir, '.zshrc');
      console.log(`Detected ZDOTDIR: ${zdotdir}`);
    } else {
      shellConfigFile = path.join(os.homedir(), '.zshrc');
    }
  } else if (shell.includes('bash')) {
    shellName = 'Bash';
    shellConfigFile = path.join(os.homedir(), '.bashrc');
  } else if (shell.includes('fish')) {
    shellName = 'Fish';
    shellConfigFile = path.join(os.homedir(), '.config', 'fish', 'config.fish');
  } else {
    console.log(`Detected shell: ${shell || 'unknown'}`);
    console.log('Manual integration required. See documentation.\n');
  }

  if (shellConfigFile) {
    console.log(`Adding lazypush integration to ${shellConfigFile}...`);

    try {
      const lazypushBinPath = await execAsync('which lazypush 2>/dev/null');
      const lazypushBinDir = path.dirname(lazypushBinPath.stdout.trim());
      const lazypushSource = path.join(lazypushBinDir, 'lazypush.sh');

      // Check if lazypush.sh exists in the installation
      if (fs.existsSync(lazypushSource)) {
        // Add lazypush sourcing to shell config
        const lazypushIntegration = `\n# lazypush - AI-powered git commit and push\nif [ -f "${lazypushSource}" ]; then\n    source "${lazypushSource}"\nfi\n`;

        const currentConfig = fs.existsSync(shellConfigFile) ? fs.readFileSync(shellConfigFile, 'utf8') : '';

        if (!currentConfig.includes('lazypush.sh') && !currentConfig.includes('lazypush - AI-powered')) {
          fs.appendFileSync(shellConfigFile, lazypushIntegration);
          console.log('✅ lazypush integrated into your shell');
        } else {
          console.log('✓ lazypush already configured');
        }
      } else {
        console.log('⚠️  lazypush.sh not found in installation');
      }
    } catch (e) {
      console.log('⚠️  Could not auto-configure shell integration');
      console.log('You can manually source lazypush.sh from your installation directory');
    }

    // Attempt to reload config
    console.log('\n🔄 Reloading shell configuration...');
    const reloadCmd = shell.includes('zsh')
      ? `zsh -c "source ${shellConfigFile}"`
      : shell.includes('bash')
      ? `bash -c "source ${shellConfigFile}"`
      : null;

    if (reloadCmd) {
      try {
        await execAsync(reloadCmd);
        console.log('✅ Configuration reloaded!');
        console.log('lazypush is now active in your current shell.');
      } catch (e) {
        console.log(`⚠️  Couldn't auto-reload. Please run: source ${shellConfigFile}`);
        console.log('   Or restart your terminal.');
      }
    } else {
      console.log(`⚠️  Please restart your terminal to activate lazypush.`);
    }
  }

  console.log('\n🎉 Setup complete! You can now use lazypush\n');
  console.log('Usage:');
  console.log('  lazypush      - Interactive file selection with fzf');
  console.log('  lazypush .    - Auto-select all files, confirm before push');
  console.log('  lazypush !    - Auto-select all and push immediately\n');
  console.log('Features:');
  console.log('  • Interactive file selection with live diff preview');
  console.log('  • AI-generated commit messages from your changes');
  console.log('  • Automatic git init if not initialized');
  console.log('  • Smart upstream branch handling\n');

  rl.close();
}

main().catch(error => {
  console.error('Error:', error.message);
  rl.close();
  process.exit(1);
});
