import path from "node:path";
import os from "node:os";
import { readdir, stat, mkdir, copyFile } from "node:fs/promises";
import type { Manifest, ManifestEntry } from "../utils/manifest.js";
import { fileExists, backupFile, timestampString, readFileUtf8, writeFileUtf8 } from "../utils/copy.js";
import { detectMarkers, extractManagedSection, replaceManagedSection } from "../utils/markers.js";

export type InstallReport = {
  skipped: string[];
  installed: string[];
  overwritten: string[];
  backupDir?: string;
};

type Options = { packageRoot: string; force: boolean; dryRun: boolean };

export async function installUser(manifest: Manifest, opts: Options): Promise<InstallReport> {
  const report: InstallReport = { skipped: [], installed: [], overwritten: [] };
  const backupDir = path.join(os.homedir(), ".codex/.backup", timestampString());

  for (const entry of manifest.user) {
    const srcAbs = path.join(opts.packageRoot, entry.source);
    const dstAbs = entry.target.startsWith("~/")
      ? path.join(os.homedir(), entry.target.slice(2))
      : entry.target;

    if (entry.recursive) {
      await installRecursive(srcAbs, dstAbs, opts, report, backupDir, entry);
    } else {
      await installOne(srcAbs, dstAbs, opts, report, backupDir, entry);
    }
  }

  if (report.overwritten.length > 0) report.backupDir = backupDir;
  return report;
}

async function installOne(
  srcAbs: string,
  dstAbs: string,
  opts: Options,
  report: InstallReport,
  backupDir: string,
  _entry: ManifestEntry
): Promise<void> {
  const exists = await fileExists(dstAbs);
  if (!exists) {
    if (!opts.dryRun) {
      await mkdir(path.dirname(dstAbs), { recursive: true });
      await copyFile(srcAbs, dstAbs);
    }
    report.installed.push(dstAbs);
    return;
  }
  if (exists && _entry.mode === "markers") {
    const source = await readFileUtf8(srcAbs);
    const current = await readFileUtf8(dstAbs);
    const state = detectMarkers(current);
    const sourceBody = extractManagedSection(source);
    if (!sourceBody) throw new Error(`하네스 템플릿에 managed 마커가 없습니다: ${srcAbs}`);
    const updated = state === "both" || state === "managed-only"
      ? replaceManagedSection(current, sourceBody)
      : `${current.trimEnd()}\n\n${source.trim()}\n`;
    if (updated === current) {
      report.skipped.push(dstAbs);
      return;
    }
    if (!opts.dryRun) {
      await backupFile(dstAbs, backupDir);
      await writeFileUtf8(dstAbs, updated);
    }
    report.overwritten.push(dstAbs);
    return;
  }
  if (!opts.force) {
    report.skipped.push(dstAbs);
    return;
  }
  if (!opts.dryRun) {
    await backupFile(dstAbs, backupDir);
    await copyFile(srcAbs, dstAbs);
  }
  report.overwritten.push(dstAbs);
}

async function installRecursive(
  srcRoot: string,
  dstRoot: string,
  opts: Options,
  report: InstallReport,
  backupDir: string,
  entry: ManifestEntry
): Promise<void> {
  async function walk(srcDir: string, dstDir: string): Promise<void> {
    const entries = await readdir(srcDir);
    for (const name of entries) {
      const srcChild = path.join(srcDir, name);
      const dstChild = path.join(dstDir, name);
      const st = await stat(srcChild);
      if (st.isDirectory()) {
        await walk(srcChild, dstChild);
      } else {
        await installOne(srcChild, dstChild, opts, report, backupDir, entry);
      }
    }
  }
  await walk(srcRoot, dstRoot);
}
