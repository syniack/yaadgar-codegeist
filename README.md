# Yaadgar for Jira — Never Solve It Twice

**Codegeist 2026 entry (Atlassian Forge)** · Category: Apps for Business Teams
(support) · Bonus: Best Agents (Rovo) + Best app with Atlassian MCP

Support queues repeat themselves. The same root cause arrives dozens of
times, worded differently, handled by different people — and every time
someone re-diagnoses it from scratch. Yaadgar (Urdu: *the one who
remembers*) gives the team a resolution memory inside Jira:

1. **Issue panel** — open any ticket and Yaadgar instantly shows prior
   resolved issues that match, with the actual resolution, who solved it,
   match score, shared terms, and whether it is safe to reuse.
2. **Rovo agent** — ask "has this been solved before?" in Rovo Chat; the
   Yaadgar Memory Agent checks memory before answering.
3. **MCP tool** — any external agent (Claude Code, Cursor, Rovo Studio)
   can call `find-resolution` via the Atlassian MCP server before solving
   cold. See `skill.md`.

## How it works

- Live memory: recently resolved issues in the same project, fetched as
  the viewing user (`read:jira-work`), so permissions are respected.
- Seeded memory: six realistic resolved support issues ship with the app
  so a fresh install demonstrates value immediately.
- Matching: dependency-free TF-IDF cosine over summary + description +
  labels, with a lexical precision gate before a match is marked
  "reusable" — raw similarity scores overlap between right and wrong
  matches (measured in the original Yaadgar benchmark: trusting raw
  scores gave 94% reuse but only 17/48 correct; the gate restored
  48/48). Every match shows *why* it fired: shared terms.
- No external backend, no egress, no Forge LLM charges. Runs entirely
  on Forge.

## Evidence from the original Yaadgar

48-ticket benchmark, 8 root causes, paraphrased repeats: shared memory
cut tokens **22.9%** on a live memory store at equal correctness
(48/48), 62% of tickets answered from memory. Same engine idea, now
native to Jira where support teams already work.

## Develop

```bash
npm test            # similarity engine tests (6)
forge login         # Atlassian account + scoped API token
forge register      # writes app id into manifest.yml
forge deploy
forge install --demo-site   # or forge install for your dev site
forge tunnel        # local dev with live reload
```

## Judge testing

Install via the installation link in the Devpost submission, open any
Jira issue, click **Yaadgar — solved before?** in the issue panel.
Try summaries like "VPN keeps dropping on home wifi" or create an issue
matching a resolved one in the project to see live memory. In Rovo Chat,
ask the Yaadgar Memory Agent: "Has this issue been solved before?"
