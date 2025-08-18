import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import inquirer from 'inquirer';

// Recreate __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Convert text to kebab-case
function toKebabCase(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters except spaces and hyphens
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
}

// Copy files from template directory with variable replacement
function copyTemplateFiles(
  templateDir,
  targetDir,
  exerciseNumber,
  kebabCaseName
) {
  function copyRecursive(srcDir, destDir) {
    const items = fs.readdirSync(srcDir);

    for (const item of items) {
      const srcPath = path.join(srcDir, item);
      const destPath = path.join(destDir, item);
      const stat = fs.statSync(srcPath);

      if (stat.isDirectory()) {
        // Create directory and recurse
        fs.mkdirSync(destPath, { recursive: true });
        copyRecursive(srcPath, destPath);
      } else {
        // Copy file and replace template variables
        let content = fs.readFileSync(srcPath, 'utf8');

        // Replace template variables
        content = content
          .replace(/\{\{projectNumber\}\}/g, exerciseNumber)
          .replace(/\{\{projectKebabName\}\}/g, kebabCaseName);

        fs.writeFileSync(destPath, content);
      }
    }
  }

  copyRecursive(templateDir, targetDir);
}

// Get next available exercise number
function getNextExerciseNumber() {
  const exercisesDir = path.join(__dirname, '../exercises');
  const nodeDir = path.join(exercisesDir, 'node');
  const reactDir = path.join(exercisesDir, 'react');

  const usedNumbers = new Set();

  // Check node exercises
  if (fs.existsSync(nodeDir)) {
    const nodeExercises = fs.readdirSync(nodeDir);
    nodeExercises.forEach((exercise) => {
      const match = exercise.match(/^(\d{4})-/);
      if (match) {
        usedNumbers.add(parseInt(match[1], 10));
      }
    });
  }

  // Check react exercises
  if (fs.existsSync(reactDir)) {
    const reactExercises = fs.readdirSync(reactDir);
    reactExercises.forEach((exercise) => {
      const match = exercise.match(/^(\d{4})-/);
      if (match) {
        usedNumbers.add(parseInt(match[1], 10));
      }
    });
  }

  // Find next available number starting from 1
  let nextNumber = 1;
  while (usedNumbers.has(nextNumber)) {
    nextNumber++;
  }

  return nextNumber.toString().padStart(4, '0');
}

async function main() {
  console.log('🚀 Creating a new exercise...\n');

  // Ask for exercise type
  const { type } = await inquirer.prompt([
    {
      type: 'list',
      name: 'type',
      message: 'What type of exercise do you want to create?',
      choices: ['node', 'react'],
    },
  ]);

  // Ask for exercise name
  const { name } = await inquirer.prompt([
    {
      type: 'input',
      name: 'name',
      message: 'What is the name of the exercise?',
      validate: (input) => {
        if (!input.trim()) {
          return 'Exercise name cannot be empty';
        }
        return true;
      },
    },
  ]);

  // Generate exercise details
  const exerciseNumber = getNextExerciseNumber();
  const kebabCaseName = toKebabCase(name.trim());
  const exerciseDirName = `${exerciseNumber}-${kebabCaseName}`;
  const exercisePath = path.join(
    __dirname,
    `../exercises/${type}/${exerciseDirName}`
  );

  // Check if directory already exists
  if (fs.existsSync(exercisePath)) {
    console.error(`❌ Exercise directory already exists: ${exerciseDirName}`);
    process.exit(1);
  }

  // Create the exercise directory
  try {
    fs.mkdirSync(exercisePath, { recursive: true });
    console.log(
      `✅ Created exercise directory: exercises/${type}/${exerciseDirName}`
    );

    // Copy template files from configs/examples
    const templateDir = path.join(__dirname, `../configs/examples/${type}`);

    if (!fs.existsSync(templateDir)) {
      console.error(
        `❌ Template directory not found: configs/examples/${type}`
      );
      process.exit(1);
    }

    console.log(`📂 Copying template files from configs/examples/${type}...`);
    copyTemplateFiles(templateDir, exercisePath, exerciseNumber, kebabCaseName);
    console.log(`✅ Template files copied successfully`);

    console.log(`\n🎉 Exercise "${name}" has been created successfully!`);
    console.log(`📁 Location: exercises/${type}/${exerciseDirName}`);
    console.log(`\nNext steps:`);
    console.log(`1. Navigate to the exercise directory`);
    console.log(`2. Install dependencies with: pnpm install`);
    console.log(`3. Start development with: pnpm dev`);
    console.log(`4. Run tests with: pnpm test`);
  } catch (error) {
    console.error(`❌ Failed to create exercise directory: ${error.message}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
