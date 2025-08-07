import inquirer from 'inquirer';
import { exec } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Recreate __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  const exerciseTypes = fs.readdirSync(path.join(__dirname, '../exercises'));

  const { type } = await inquirer.prompt([
    {
      type: 'list',
      name: 'type',
      message: 'Which exercise type?',
      choices: exerciseTypes,
    },
  ]);

  const exercises = fs.readdirSync(
    path.join(__dirname, `../exercises/${type}`)
  );

  const { exercise } = await inquirer.prompt([
    {
      type: 'list',
      name: 'exercise',
      message: 'Which exercise?',
      choices: exercises,
    },
  ]);

  const { command } = await inquirer.prompt([
    {
      type: 'list',
      name: 'command',
      message: 'What do you want to do?',
      choices: ['dev', 'test'],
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
