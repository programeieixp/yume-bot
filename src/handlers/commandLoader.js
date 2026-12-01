import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true }), files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else if (entry.isFile() && entry.name.endsWith('.js')) files.push(full);
  }
  return files.sort();
}
export function validateCommand(command, file) {
  if (!command || typeof command.execute !== 'function') throw new Error(`Command module has no execute() function: ${file}`);
  if (typeof command.data?.toJSON !== 'function' || typeof command.data.name !== 'string') throw new Error(`Command module has no SlashCommandBuilder data: ${file}`);
  if (!command.data.description?.trim()) throw new Error(`Command has an empty description: ${command.data.name}`);
}
export async function loadCommands(commandsDir, logger) {
  const commands = new Map();
  for (const file of await walk(commandsDir)) {
    const mod = await import(pathToFileURL(file).href), command = mod.default;
    validateCommand(command, path.relative(commandsDir, file));
    const name = command.data.name;
    if (commands.has(name)) throw new Error(`Duplicate command name: ${name}`);
    commands.set(name, command);
  }
  logger?.info('commands_loaded', { count: commands.size });
  return commands;
}