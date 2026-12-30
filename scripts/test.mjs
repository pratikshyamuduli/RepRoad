// Runs Vitest. VS Code can open this folder as "e:\" while Node uses "E:\", and then
// Vitest loads itself twice and finds no tests. Starting it from "E:\" avoids that.
import { spawnSync } from "node:child_process";

const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const args = ["node_modules/vitest/vitest.mjs", "run", ...process.argv.slice(2)];
process.exit(spawnSync(process.execPath, args, { cwd, stdio: "inherit" }).status ?? 1);
