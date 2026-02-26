#!/usr/bin/env bun

import { readFileSync, existsSync, mkdirSync, symlinkSync, cpSync, rmSync, lstatSync } from "fs";
import { resolve, join, basename } from "path";
import { homedir } from "os";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const copyMode = args.includes("--copy");
const targetIdx = args.indexOf("--target");
const targetAgent = targetIdx !== -1 ? args[targetIdx + 1] : null;

if (!targetAgent) {
  console.error("Usage: bun run install.ts --target <agent|all> [--copy] [--dry-run]");
  process.exit(1);
}

const ROOT = import.meta.dir;
const manifest = JSON.parse(readFileSync(join(ROOT, "manifest.json"), "utf-8"));

function expandPath(p: string): string {
  return p.replace(/^~/, homedir());
}

const agents = targetAgent === "all"
  ? Object.keys(manifest.agents)
  : [targetAgent];

for (const agent of agents) {
  const agentConfig = manifest.agents[agent];
  if (!agentConfig) {
    console.error(`Unknown agent: ${agent}`);
    continue;
  }

  const destBase = expandPath(agentConfig.path);
  console.log(`\n📦 Installing skills for ${agent} → ${destBase}`);

  for (const [skillName, skillConfig] of Object.entries(manifest.skills) as [string, any][]) {
    if (!skillConfig.targets.includes(agent)) continue;

    const srcPath = resolve(ROOT, "skills", skillName);
    const destPath = join(destBase, skillName);
    const adapterPath = resolve(ROOT, "adapters", agent, skillName);

    if (!existsSync(srcPath)) {
      console.log(`  ⚠️  ${skillName}: source not found at ${srcPath}, skipping`);
      continue;
    }

    if (dryRun) {
      const mode = copyMode ? "copy" : "symlink";
      console.log(`  [dry-run] ${skillName} → ${destPath} (${mode})`);
      if (existsSync(adapterPath)) {
        console.log(`  [dry-run] ${skillName}: adapter found at ${adapterPath}`);
      }
      continue;
    }

    // Ensure parent directory exists
    mkdirSync(destBase, { recursive: true });

    // Remove existing (symlink or directory)
    if (existsSync(destPath) || (lstatSync(destPath, { throwIfNoEntry: false })?.isSymbolicLink())) {
      try { rmSync(destPath, { recursive: true, force: true }); } catch {}
    }

    if (copyMode) {
      cpSync(srcPath, destPath, { recursive: true });
      console.log(`  ✅ ${skillName} (copied)`);
    } else {
      symlinkSync(srcPath, destPath);
      console.log(`  ✅ ${skillName} (symlinked)`);
    }

    // Copy adapter files alongside if they exist
    if (existsSync(adapterPath)) {
      const adapterFiles = Bun.spawnSync(["ls", adapterPath]).stdout.toString().trim().split("\n");
      for (const file of adapterFiles) {
        if (!file) continue;
        const adapterSrc = join(adapterPath, file);
        const adapterDest = join(destPath, file);
        cpSync(adapterSrc, adapterDest);
        console.log(`  📎 ${skillName}: adapter file ${file} applied`);
      }
    }
  }
}

if (dryRun) {
  console.log("\n🔍 Dry run complete. No changes made.");
} else {
  console.log("\n✅ Installation complete.");
}
