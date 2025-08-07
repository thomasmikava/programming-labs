Hello\! I need you to scaffold a complete monorepo project structure for a programming lab environment. The goal is to have self-contained exercises for React and Node.js, supported by a set of shared configurations and packages. Please follow these steps precisely.

### **Step 1: Create the Root Directory Structure and Files**

Create the following files and directories at the root of the project:

- `/package.json`
- `/pnpm-workspace.yaml`
- `/.prettierrc`
- `/tsconfig.base.json`
- `/.eslintrc.js`
- `/scripts/`
- `/configs/`
- `/packages/`
- `/exercises/`

### **Step 2: Populate the Root Configuration Files**

Use the exact content provided below for each file.

**`/package.json`**
This file defines the project name, marks it as a private monorepo, specifies the pnpm workspace setup, and lists all the shared development dependencies. It also includes a custom `start` script for an interactive CLI.

```json
{
  "name": "programming-labs",
  "private": true,
  "version": "1.0.0",
  "description": "A monorepo for hands-on programming exercises.",
  "scripts": {
    "start": "node ./scripts/start.js"
  },
  "devDependencies": {
    "@emotion/eslint-plugin": "11.12.0",
    "@types/inquirer": "9.0.9",
    "@types/node": "22.13.0",
    "@types/react": "19.1.9",
    "@types/react-dom": "19.1.7",
    "@typescript-eslint/eslint-plugin": "8.39.0",
    "@typescript-eslint/parser": "8.39.0",
    "@vitejs/plugin-react": "4.7.0",
    "eslint": "9.32.0",
    "eslint-config-prettier": "10.1.8",
    "eslint-plugin-import": "2.32.0",
    "eslint-plugin-react": "7.37.5",
    "eslint-plugin-react-hooks": "5.2.0",
    "inquirer": "12.9.0",
    "jsdom": "26.1.0",
    "prettier": "3.6.2",
    "typescript": "5.9.2",
    "vite": "7.0.6",
    "vite-plugin-svgr": "4.3.0",
    "vite-tsconfig-paths": "5.1.4",
    "vitest": "3.2.4"
  },
  "packageManager": "pnpm@10.14.0"
}
```

**`/pnpm-workspace.yaml`**
This file tells pnpm where to find all the packages in the monorepo.

```yaml
packages:
  - "packages/*"
  - "exercises/react/*"
  - "exercises/node/*"
```

**`/.prettierrc`**
A single, simple Prettier configuration for consistent code formatting across the entire project.

```json
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "es5",
  "arrowParens": "always",
  "printWidth": 80
}
```

**`/tsconfig.base.json`**
This is the master TypeScript configuration. It sets the compiler defaults and, most importantly, defines the path aliases for our shared packages.

```json
{
  "compilerOptions": {
    "target": "ESNext",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "baseUrl": ".",
    "paths": {
      "@shared-fe/*": ["packages/shared-fe/src/*"],
      "@shared-be/*": ["packages/shared-be/src/*"],
      "@shared-utils/*": ["packages/utils/src/*"],
      "@shared-types/*": ["packages/types/src/*"]
    }
  },
  "exclude": ["node_modules"]
}
```

**`/.eslintrc.js`**
The base ESLint configuration for the entire monorepo.

```javascript
module.exports = {
  root: true,
  parser: "@typescript-eslint/parser",
  plugins: ["@typescript-eslint", "prettier", "import"],
  extends: [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:import/recommended",
    "plugin:import/typescript",
    "prettier",
  ],
  rules: {
    "import/no-unresolved": "error",
  },
  settings: {
    "import/resolver": {
      typescript: {
        alwaysTryTypes: true,
      },
    },
  },
};
```

### **Step 3: Create the Interactive CLI Script**

Create the file `/scripts/start.js` with the following content. This script will make it easy for developers to run exercises.

```javascript
const inquirer = require("inquirer");
const { exec } = require("child_process");
const fs = require("fs");
const path = require("path");

async function main() {
  const exerciseTypes = fs.readdirSync(path.join(__dirname, "../exercises"));

  const { type } = await inquirer.prompt([
    {
      type: "list",
      name: "type",
      message: "Which exercise type?",
      choices: exerciseTypes,
    },
  ]);

  const exercises = fs.readdirSync(
    path.join(__dirname, `../exercises/${type}`)
  );

  const { exercise } = await inquirer.prompt([
    {
      type: "list",
      name: "exercise",
      message: "Which exercise?",
      choices: exercises,
    },
  ]);

  const { command } = await inquirer.prompt([
    {
      type: "list",
      name: "command",
      message: "What do you want to do?",
      choices: ["dev", "test"],
    },
  ]);

  const packageName = `${type}-${exercise}`;
  const fullCommand = `pnpm --filter ${packageName} ${command}`;

  console.log(`\n> Running: ${fullCommand}\n`);

  const child = exec(fullCommand);
  child.stdout.pipe(process.stdout);
  child.stderr.pipe(process.stderr);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
```

### **Step 4: Create the Shared Configurations**

Inside the `/configs` directory, create the following files. These are the reusable config templates for our exercises.

**`/configs/tsconfig.react.json`**

```json
{
  "extends": "../tsconfig.base.json",
  "compilerOptions": {
    "jsx": "react-jsx",
    "lib": ["DOM", "DOM.Iterable", "ESNext"]
  }
}
```

**`/configs/tsconfig.node.json`**

```json
{
  "extends": "../tsconfig.base.json",
  "compilerOptions": {
    "lib": ["ESNext"],
    "module": "NodeNext"
  }
}
```

**`/configs/eslint-config-react.js`**

```javascript
module.exports = {
  extends: [
    require.resolve("../.eslintrc.js"),
    "plugin:react/recommended",
    "plugin:react-hooks/recommended",
    "plugin:@emotion/recommended",
  ],
  settings: { react: { version: "detect" } },
  env: { browser: true, es2020: true },
  rules: {
    "react/react-in-jsx-scope": "off",
    "import/no-restricted-paths": [
      "error",
      {
        zones: [
          {
            target: "./src",
            from: "packages/shared-be",
            message: "React exercises cannot import from backend packages.",
          },
        ],
      },
    ],
  },
};
```

**`/configs/eslint-config-node.js`**

```javascript
module.exports = {
  extends: [require.resolve("../.eslintrc.js")],
  env: { node: true, es2020: true },
  rules: {
    "import/no-restricted-paths": [
      "error",
      {
        zones: [
          {
            target: "./src",
            from: "packages/shared-fe",
            message: "Node exercises cannot import from frontend packages.",
          },
        ],
      },
    ],
  },
};
```

### **Step 5: Create the Shared Packages Structure**

Inside the `/packages` directory, create the following structure. These are placeholder packages that exercises can import from using path aliases.

- `/packages/shared-fe/src/index.ts`
- `/packages/shared-fe/package.json`
- `/packages/shared-be/src/index.ts`
- `/packages/shared-be/package.json`
- `/packages/utils/src/index.ts`
- `/packages/utils/package.json`
- `/packages/types/src/index.ts`
- `/packages/types/package.json`

For each `package.json` file, use this template, replacing `"@your-org/package-name"` with the appropriate name (e.g., `"@your-org/shared-fe"`):

```json
{
  "name": "@your-org/package-name",
  "version": "1.0.0",
  "main": "./src/index.ts",
  "types": "./src/index.ts"
}
```

Leave all `index.ts` files empty for now.

### **Step 6: Create a Sample React Exercise Template**

Finally, create a complete sample exercise that uses our shared configs. This will serve as a template for all future React exercises.

Create the directory `/exercises/react/01-hello-react/` and populate it with the following files and subdirectories:

- `/exercises/react/01-hello-react/public/vite.svg` (can be any placeholder SVG)
- `/exercises/react/01-hello-react/src/main.tsx`
- `/exercises/react/01-hello-react/src/App.tsx`
- `/exercises/react/01-hello-react/src/App.test.tsx`
- `/exercises/react/01-hello-react/package.json`
- `/exercises/react/01-hello-react/README.md`
- `/exercises/react/01-hello-react/vite.config.ts`
- `/exercises/react/01-hello-react/tsconfig.json`
- `/exercises/react/01-hello-react/.eslintrc.js`

**`package.json`**

```json
{
  "name": "react-01-hello-react",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "test": "vitest run"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  }
}
```

**`vite.config.ts`**

```typescript
import { defineConfig, mergeConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import tsconfigPaths from "vite-tsconfig-paths";

// This is the standard config for all React exercises
const baseConfig = defineConfig({
  plugins: [react(), svgr(), tsconfigPaths()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/setupTests.ts",
  },
});

// If an exercise needs a special override, it can be merged here.
// For this template, we just export the standard config.
export default baseConfig;
```

**`tsconfig.json`**

```json
{
  "extends": "../../../configs/tsconfig.react.json",
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

Also create a **/exercises/react/01-hello-react/tsconfig.node.json** file for vite config:

```json
{
  "extends": "../../../configs/tsconfig.node.json",
  "compilerOptions": {
    "composite": true
  },
  "include": ["vite.config.ts"]
}
```

**`.eslintrc.js`**

```javascript
module.exports = {
  root: true,
  extends: require.resolve("../../../configs/eslint-config-react.js"),
};
```

**`README.md`**

```markdown
# Exercise 1: Hello React

## 🎯 Goal

Your task is to render a simple "Hello, World!" message using a React component.

## 📝 Instructions

1.  Open `src/App.tsx`.
2.  Modify the component to display an `<h1>` tag with the text "Hello, World!".
3.  Run `pnpm test` from this directory to verify your solution.
```

**`src/main.tsx`**

```typescript
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**`src/App.tsx`**

```typescript
function App() {
  // YOUR CODE GOES HERE
  return <div>Edit me!</div>;
}

export default App;
```

**`src/App.test.tsx`**

```typescript
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "./App";

describe("App component", () => {
  it("should render Hello, World!", () => {
    render(<App />);
    const heading = screen.getByRole("heading", {
      level: 1,
      name: /Hello, World!/i,
    });
    expect(heading).toBeInTheDocument();
  });
});
```

Please generate this entire structure. Thank you\!
