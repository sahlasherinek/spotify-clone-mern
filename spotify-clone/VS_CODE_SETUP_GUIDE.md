# VS Code Setup Guide for Spotify Clone

This comprehensive guide will help you set up Visual Studio Code for optimal development experience with the Spotify Clone project.

## 📋 Prerequisites

- **Visual Studio Code** (latest version)
- **Node.js** (version 14 or higher)
- **Git** installed and configured
- **MongoDB** (local or Atlas account)

## 🔧 Essential Extensions

Install these extensions for the best development experience:

### JavaScript/React Extensions
```
1. ES7+ React/Redux/React-Native snippets (dsznajder.es7-react-js-snippets)
2. Bracket Pair Colorizer (CoenraadS.bracket-pair-colorizer)
3. Auto Rename Tag (formulahendry.auto-rename-tag)
4. JavaScript (ES6) code snippets (xabikos.JavaScriptSnippets)
5. React Extension Pack (jawandarajbir.react-vscode-extension-pack)
```

### CSS/Styling Extensions
```
6. Tailwind CSS IntelliSense (bradlc.vscode-tailwindcss)
7. CSS Peek (pranaygp.vscode-css-peek)
8. Live Server (ritwickdey.LiveServer)
9. Color Highlight (naumovs.color-highlight)
```

### Code Quality Extensions
```
10. Prettier - Code formatter (esbenp.prettier-vscode)
11. ESLint (dbaeumer.vscode-eslint)
12. GitLens — Git supercharged (eamodio.gitlens)
13. Error Lens (usernamehw.errorlens)
```

### Database Extensions
```
14. MongoDB for VS Code (mongodb.mongodb-vscode)
15. REST Client (humao.rest-client)
```

### General Productivity
```
16. Thunder Client (rangav.vscode-thunder-client)
17. Auto Import - ES6, TS, JSX, TSX (steoates.autoimport)
18. Path Intellisense (christian-kohler.path-intellisense)
19. Material Icon Theme (PKief.material-icon-theme)
20. One Dark Pro (zhuangtongfa.Material-theme)
```

## ⚙️ VS Code Configuration

### 1. Settings Configuration

Create or update your VS Code settings.json:

**File** → **Preferences** → **Settings** → Click the `{}` icon (Open Settings JSON)

```json
{
  // Editor Settings
  "editor.fontSize": 14,
  "editor.fontFamily": "'Fira Code', 'Courier New', monospace",
  "editor.fontLigatures": true,
  "editor.lineHeight": 1.5,
  "editor.tabSize": 2,
  "editor.wordWrap": "on",
  "editor.formatOnSave": true,
  "editor.formatOnPaste": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "editor.suggestSelection": "first",
  "editor.minimap.enabled": true,
  "editor.minimap.maxColumn": 120,

  // File Settings
  "files.autoSave": "afterDelay",
  "files.autoSaveDelay": 1000,
  "files.trimTrailingWhitespace": true,
  "files.insertFinalNewline": true,
  "files.exclude": {
    "**/node_modules": true,
    "**/dist": true,
    "**/build": true,
    "**/.git": true
  },

  // Language Specific Settings
  "[javascript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[javascriptreact]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[json]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[css]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },

  // Emmet Settings
  "emmet.includeLanguages": {
    "javascript": "javascriptreact",
    "typescript": "typescriptreact"
  },
  "emmet.triggerExpansionOnTab": true,

  // Terminal Settings
  "terminal.integrated.fontSize": 14,
  "terminal.integrated.shell.windows": "C:\\Program Files\\Git\\bin\\bash.exe",

  // Tailwind CSS
  "tailwindCSS.includeLanguages": {
    "javascript": "javascript",
    "html": "HTML"
  },
  "tailwindCSS.experimental.classRegex": [
    "class.*?=.*?[\"'`]([^\"'`]*.*?)[\"'`]",
    "className.*?=.*?[\"'`]([^\"'`]*.*?)[\"'`]",
    "classList.*?=.*?[\"'`]([^\"'`]*.*?)[\"'`]"
  ],

  // Git Settings
  "git.enableSmartCommit": true,
  "git.confirmSync": false,
  "git.autofetch": true,

  // Theme and Icons
  "workbench.colorTheme": "One Dark Pro",
  "workbench.iconTheme": "material-icon-theme",
  "workbench.startupEditor": "welcomePage",

  // Explorer Settings
  "explorer.confirmDelete": false,
  "explorer.confirmDragAndDrop": false,

  // Bracket Pair Colorizer
  "bracket-pair-colorizer-2.colors": [
    "#ffd700",
    "#da70d6",
    "#87ceeb"
  ],

  // Error Lens
  "errorLens.enabled": true,
  "errorLens.delay": 500
}
```

### 2. Prettier Configuration

Create `.prettierrc` in the project root:

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false,
  "arrowParens": "avoid",
  "endOfLine": "lf",
  "bracketSpacing": true,
  "jsxBracketSameLine": false,
  "jsxSingleQuote": false
}
```

### 3. ESLint Configuration

Create `.eslintrc.js` in the frontend directory:

```javascript
module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
  ],
  parserOptions: {
    ecmaFeatures: {
      jsx: true,
    },
    ecmaVersion: 12,
    sourceType: 'module',
  },
  plugins: ['react', 'react-hooks'],
  rules: {
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
    'no-unused-vars': 'warn',
    'no-console': 'warn',
  },
  settings: {
    react: {
      version: 'detect',
    },
  },
};
```

## 🚀 Project Setup in VS Code

### 1. Clone and Open Project

```bash
# Clone the repository
git clone <your-repository-url>
cd spotify-clone

# Open in VS Code
code .
```

### 2. Workspace Configuration

Create `.vscode/settings.json` in project root:

```json
{
  "search.exclude": {
    "**/node_modules": true,
    "**/uploads": true,
    "**/dist": true,
    "**/build": true
  },
  "files.exclude": {
    "**/node_modules": true,
    "**/.git": true,
    "**/.DS_Store": true
  },
  "typescript.preferences.importModuleSpecifier": "relative",
  "javascript.preferences.importModuleSpecifier": "relative"
}
```

### 3. Launch Configuration

Create `.vscode/launch.json` for debugging:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Launch Backend",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/backend/server.js",
      "env": {
        "NODE_ENV": "development"
      },
      "console": "integratedTerminal",
      "restart": true,
      "runtimeExecutable": "nodemon",
      "skipFiles": ["<node_internals>/**"]
    },
    {
      "name": "Launch Frontend",
      "type": "node",
      "request": "launch",
      "cwd": "${workspaceFolder}/frontend",
      "program": "${workspaceFolder}/frontend/node_modules/.bin/vite",
      "args": ["dev"],
      "console": "integratedTerminal"
    }
  ]
}
```

### 4. Tasks Configuration

Create `.vscode/tasks.json`:

```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "Install Backend Dependencies",
      "type": "shell",
      "command": "npm install",
      "group": "build",
      "options": {
        "cwd": "${workspaceFolder}/backend"
      }
    },
    {
      "label": "Install Frontend Dependencies",
      "type": "shell",
      "command": "npm install",
      "group": "build",
      "options": {
        "cwd": "${workspaceFolder}/frontend"
      }
    },
    {
      "label": "Start Backend",
      "type": "shell",
      "command": "npm start",
      "group": "build",
      "options": {
        "cwd": "${workspaceFolder}/backend"
      }
    },
    {
      "label": "Start Frontend",
      "type": "shell",
      "command": "npm run dev",
      "group": "build",
      "options": {
        "cwd": "${workspaceFolder}/frontend"
      }
    },
    {
      "label": "Build Frontend",
      "type": "shell",
      "command": "npm run build",
      "group": "build",
      "options": {
        "cwd": "${workspaceFolder}/frontend"
      }
    }
  ]
}
```

## 🔧 Useful Shortcuts and Snippets

### Custom Code Snippets

Create custom React snippets by going to:
**File** → **Preferences** → **Configure User Snippets** → **javascriptreact.json**

```json
{
  "React Functional Component": {
    "prefix": "rfc",
    "body": [
      "import React from 'react';",
      "",
      "const ${1:ComponentName} = () => {",
      "  return (",
      "    <div className=\"$2\">",
      "      $3",
      "    </div>",
      "  );",
      "};",
      "",
      "export default ${1:ComponentName};"
    ],
    "description": "Create a React functional component"
  },
  "useState Hook": {
    "prefix": "us",
    "body": [
      "const [${1:state}, set${1/(.*)/${1:/capitalize}/}] = useState($2);"
    ],
    "description": "Create useState hook"
  },
  "useEffect Hook": {
    "prefix": "ue",
    "body": [
      "useEffect(() => {",
      "  $1",
      "}, [$2]);"
    ],
    "description": "Create useEffect hook"
  },
  "Console Log": {
    "prefix": "cl",
    "body": ["console.log('$1', $1);"],
    "description": "Console log with label"
  },
  "Tailwind Container": {
    "prefix": "twc",
    "body": [
      "<div className=\"max-w-7xl mx-auto px-4 sm:px-6 lg:px-8\">",
      "  $1",
      "</div>"
    ],
    "description": "Tailwind container"
  }
}
```

### Essential Keyboard Shortcuts

```
Ctrl+Shift+P        Command Palette
Ctrl+`              Toggle Terminal
Ctrl+B              Toggle Sidebar
Ctrl+Shift+E        Explorer
Ctrl+Shift+F        Search
Ctrl+Shift+G        Source Control
Ctrl+Shift+D        Debug
Ctrl+Shift+X        Extensions
Ctrl+,              Settings
F12                 Go to Definition
Alt+F12             Peek Definition
Ctrl+Shift+O        Go to Symbol
Ctrl+P              Quick Open File
Ctrl+Shift+L        Select All Occurrences
Alt+Click           Multiple Cursors
Ctrl+/              Toggle Comment
Shift+Alt+F         Format Document
Ctrl+K Ctrl+F       Format Selection
```

## 🗂️ Recommended File Organization

```
spotify-clone/
├── .vscode/
│   ├── settings.json
│   ├── launch.json
│   ├── tasks.json
│   └── extensions.json
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── .env
│   ├── .gitignore
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── utils/
│   │   └── index.css
│   ├── .env
│   ├── .eslintrc.js
│   ├── .prettierrc
│   └── vite.config.js
├── .gitignore
├── README.md
└── VS_CODE_SETUP_GUIDE.md
```

## 🛠️ Development Workflow

### 1. Daily Setup
1. Open VS Code
2. Open integrated terminal (`Ctrl+``)
3. Start both servers:
   ```bash
   # Terminal 1 - Backend
   cd backend && npm start
   
   # Terminal 2 - Frontend
   cd frontend && npm run dev
   ```

### 2. Git Integration
- Use GitLens for advanced Git features
- Stage changes in Source Control panel
- Write meaningful commit messages
- Use branch protection for main branch

### 3. Debugging
- Set breakpoints by clicking line numbers
- Use F5 to start debugging
- Inspect variables in Debug Console
- Use Thunder Client for API testing

### 4. Code Quality
- Format on save is enabled
- ESLint shows real-time errors
- Prettier formats code automatically
- Error Lens shows inline error messages

## 🔍 Troubleshooting

### Common Issues

1. **Extensions not working**
   - Reload VS Code: `Ctrl+Shift+P` → "Developer: Reload Window"
   - Check extension compatibility

2. **Prettier not formatting**
   - Check default formatter setting
   - Verify .prettierrc file exists
   - Install Prettier extension

3. **Tailwind IntelliSense not working**
   - Check tailwind.config.js exists
   - Verify Tailwind CSS extension is installed
   - Restart VS Code

4. **Debug configuration not working**
   - Check launch.json syntax
   - Verify file paths are correct
   - Install Node.js debugging extension

### Performance Tips

1. **Exclude unnecessary folders**
   - Add node_modules to search.exclude
   - Exclude build directories
   - Use .gitignore patterns

2. **Optimize extensions**
   - Disable unused extensions
   - Only install necessary extensions
   - Update extensions regularly

3. **Memory management**
   - Close unused tabs
   - Restart VS Code periodically
   - Clear terminal history

## 📚 Learning Resources

### VS Code Documentation
- [Official VS Code Docs](https://code.visualstudio.com/docs)
- [React Development Setup](https://code.visualstudio.com/docs/nodejs/reactjs-tutorial)
- [Node.js Debugging](https://code.visualstudio.com/docs/nodejs/nodejs-debugging)

### Extensions Documentation
- [Tailwind CSS IntelliSense](https://marketplace.visualstudio.com/items?itemName=bradlc.vscode-tailwindcss)
- [ES7+ React Snippets](https://marketplace.visualstudio.com/items?itemName=dsznajder.es7-react-js-snippets)
- [GitLens](https://marketplace.visualstudio.com/items?itemName=eamodio.gitlens)

## 🎯 Pro Tips

1. **Use Command Palette extensively**: `Ctrl+Shift+P` for everything
2. **Master multi-cursor editing**: `Alt+Click` for multiple selections
3. **Use Zen Mode**: `Ctrl+K Z` for distraction-free coding
4. **Customize keybindings**: File → Preferences → Keyboard Shortcuts
5. **Use workspace settings**: Different settings per project
6. **Leverage IntelliSense**: Ctrl+Space for suggestions
7. **Use integrated terminal**: No need for external terminal
8. **Learn Emmet**: Fast HTML/CSS writing
9. **Use snippets**: Create custom code templates
10. **Regular updates**: Keep VS Code and extensions updated

---

**Happy Coding! 🚀**

This setup will provide you with a professional development environment for building the Spotify Clone with optimal productivity and code quality.