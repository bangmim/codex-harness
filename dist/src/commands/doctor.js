import os from "node:os";
import path from "node:path";
import { access, readFile } from "node:fs/promises";
export async function runDoctor(cwd = process.cwd(), log = console.log) {
    const codexHome = process.env.CODEX_HOME || path.join(os.homedir(), ".codex");
    const checks = [
        ["전역 AGENTS", path.join(codexHome, "AGENTS.md")],
        ["multi-agent-review skill", path.join(codexHome, "skills", "multi-agent-review", "SKILL.md")],
        ["프로젝트 AGENTS", path.join(cwd, "AGENTS.md")],
        ["프로젝트 PLAN", path.join(cwd, "PLAN.md")],
    ];
    const failed = [];
    for (const [label, file] of checks) {
        try {
            await access(file);
            log(`PASS  ${label}: ${file}`);
        }
        catch {
            failed.push(label);
            log(`FAIL  ${label}: ${file}`);
        }
    }
    try {
        const globalAgents = await readFile(path.join(codexHome, "AGENTS.md"), "utf8");
        for (const required of ["보안", "UI/UX", "QA", "$cnp --mr"]) {
            if (!globalAgents.includes(required)) {
                failed.push(`전역 AGENTS 규칙: ${required}`);
                log(`FAIL  전역 AGENTS 규칙: ${required}`);
            }
        }
    }
    catch {
        // The missing file is already reported above.
    }
    if (failed.length > 0)
        throw new Error(`하네스 자체 점검 실패: ${failed.join(", ")}`);
    log("✅ Codex harness self-test passed");
}
