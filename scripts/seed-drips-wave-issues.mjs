#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const apply = process.argv.includes('--apply');
const issuesPath = resolve(process.cwd(), 'docs/drips-wave-issues.json');
const issues = JSON.parse(readFileSync(issuesPath, 'utf8'));

function formatIssueBody(issue) {
  const files = (issue.filesLikelyAffected || []).map((f) => `- \`${f}\``).join('\n');
  const criteria = (issue.acceptanceCriteria || []).map((c) => `- [ ] ${c}`).join('\n');
  const tests = (issue.testingRequirements || []).map((t) => `- ${t}`).join('\n');

  return [
    `## Summary`,
    issue.summary,
    '',
    `## Context`,
    `**Milestone:** ${issue.milestone}  `,
    `**Category:** ${issue.category}  `,
    `**Drips Wave Complexity:** ${issue.complexity} (${issue.estimatedPoints} pts)`,
    '',
    `### Background`,
    issue.background,
    '',
    `### Problem Statement`,
    issue.problemStatement,
    '',
    `### Proposed Solution`,
    issue.proposedSolution,
    '',
    `## Likely Affected Files`,
    files,
    '',
    `## Acceptance Criteria`,
    criteria,
    '',
    `## Testing Requirements`,
    tests,
  ].join('\n');
}

for (const issue of issues) {
  const labels = Array.from(new Set([...(issue.labels || []), 'drips-wave']));
  const body = formatIssueBody(issue);

  if (!apply) {
    console.log(`[DRY RUN] Would create: ${issue.title} (${issue.complexity} / ${issue.estimatedPoints} pts) [${labels.join(', ')}]`);
    continue;
  }

  for (const label of labels) {
    try {
      execFileSync('gh', ['label', 'create', label, '--force'], { stdio: 'ignore' });
    } catch {
      // label already exists or insufficient perms
    }
  }

  const args = ['issue', 'create', '--title', issue.title, '--body', body];
  for (const label of labels) {
    args.push('--label', label);
  }
  const url = execFileSync('gh', args, { encoding: 'utf8' }).trim();
  console.log(`Created: ${url}`);
}

if (!apply) {
  console.log(`\nDry run complete (${issues.length} issues). Re-run with --apply to publish to GitHub.`);
}
