# Yaadgar for Jira — Never Solve It Twice

**Codegeist 2026 entry (Atlassian Forge)** · Category: Apps for Business Teams
(support) · Bonus: Best Agents (Rovo) + Best app with Atlassian MCP

Support queues repeat themselves. The same root cause arrives dozens of
times, worded differently, handled by different people — and every time
someone re-diagnoses it from scratch. Yaadgar (Urdu: *the one who
remembers*) gives the team a resolution memory inside Jira:

1. **Issue panel** — open any ticket and Yaadgar instantly shows prior
   resolved issues that match, with the actual resolution text, who solved
   it, how many times it was reused, a match score, and the shared terms
   that explain *why* it matched. One click places the fix as an internal
   note for human confirmation — never auto-applied.
2. **Rovo agent** — ask "has this been solved before?" in Rovo Chat; the
   Yaadgar Memory Agent checks memory before answering.
3. MCP tool — manifest.yml declares a rovo:mcp module (Yaadgar Memory MCP) exposing find-resolution to custom agents in Rovo Studio. External MCP-client access requires an admin to enable the installed app's tools first and then OAuth as a permitted user; that external invocation is not demonstrated in the demo video. See skill.md for the intended memory-check workflow.

## How it works

- **Live memory:** recently resolved issues in the same project, fetched as
  the viewing user (`read:jira-work`), so permissions are respected.
- **Seeded memory:** six realistic resolved support issues ship with the app
  so a fresh install demonstrates value immediately.
- **Matching:** dependency-free TF-IDF cosine over summary + description +
  labels, with a lexical precision gate (reusable ≥ 0.25, weak ≥ 0.16) —
  Yaadgar says "no confident match" instead of guessing, and shows *why*
  it fired: shared terms.
- **No external backend**, no egress, no Forge LLM charges. Runs entirely
  on Forge.

## Evidence from the original Yaadgar

48-ticket benchmark, 8 root causes, paraphrased repeats: shared memory cut
tokens **22.9%** on a live memory store at equal correctness (48/48), 62%
of tickets answered from memory. Same engine idea, now native to Jira.

## Evidence and limitations

- **Benchmark scope:** the 22.9% token saving and 48/48 correctness come from a 48-ticket benchmark (8 root causes, paraphrased repeats), not from production Jira traffic. It shows the memory-plus-gate design can work; it does not prove production savings.
- **Score meaning:** match percentages are lexical TF-IDF cosine scores, not probabilities or calibrated confidence. A 75% match means strong term overlap, not a 75% chance the fix is correct; a human still confirms before reusing it.
- **Panel vs. action corpus:** the panel ranks the full ticket (summary, description and labels) against live project resolutions plus seeded memory. The Rovo/MCP `find-resolution` action is summary-led and searches seeded memory only when no project key is supplied; supplying a project key adds that project's Done issues. Different query text and corpus therefore change the score even when both surfaces return the same fix (e.g. 51% in the panel vs. 35% via Rovo for DEMO-101 in the demo).
- **Seeded demo data:** six seeded resolutions ship with the app so a fresh install demonstrates value immediately. They are demo data, not the installing team's real history; live project resolutions are searched alongside them.
- **Precision gate:** matches at or above 0.25 are presented as reusable, 0.16–0.25 as weak, and below 0.16 no confident match is shown. These thresholds are hand-set, and every suggested fix requires human confirmation — nothing is auto-applied.
- **Video scope:** the demo video shows the issue panel and the Rovo agent. It does not show an external MCP-client invocation or an installation click-through.
- **Tests:** 6 automated tests cover the similarity engine and gate (`npm test`, 6/6 passing). There are no integration tests against a live Jira site.

## Develop

```bash
npm test        # similarity engine tests (6)
forge login     # Atlassian account + scoped API token
forge register  # writes app id into manifest.yml
forge deploy
forge install --site <your-site>.atlassian.net --product jira
```

## Judge testing

Install via the installation link in the Devpost submission, open any Jira
issue, click "Yaadgar — solved before?" in the issue panel. Try summaries
like "VPN keeps dropping on home wifi" or create an issue matching a
resolved one in your project.

## Judge verification

1. **Instant try:** after installing, create a Jira issue titled exactly "Password reset email never arrives" and open the Yaadgar panel. Expected: DEMO-102, match 75%, reusable: yes, with the mail-gateway allowlist resolution.
2. **VPN paraphrase:** create an issue like "VPN keeps dropping on home wifi". Expected: DEMO-101, the MTU 1280 fix.
3. **Negative check:** open an unrelated issue. Expected: no confident prior match is presented as reusable, because the precision gate withholds weak matches.
4. **Rovo agent:** ask the Yaadgar Memory Agent "Has this issue been solved before?" Expected: it answers from the same memory and cites the prior resolution.
5. **Optional MCP check:** in Jira, open Ask Rovo, open the agent selector, choose Create agent, skip to the manual step, and in Tools choose Add tools, scroll to Connected apps, select the Yaadgar app and its Find prior resolution tool, then Add, name the agent, and Publish it. Select that agent and ask it to call find-resolution with exactly `{"summary":"Password reset email never arrives"}` and no projectKey. Expected top result with seeded memory only: DEMO-102, match 75%, reusable: yes. External MCP-client access additionally requires an admin to enable the app's tools in Atlassian Administration (Apps > Sites > your site > Connected apps) and OAuth as a permitted user; it is not demonstrated in the video.
6. **Tests:** run `npm test`. Expected: 6/6 passing.
