import { findResolutions } from './core/service.js';

// Rovo action + MCP tool: any agent can ask Yaadgar before solving cold.
export async function findResolutionAction(payload) {
  const { matches } = await findResolutions({
    summary: payload.summary || payload.query || '',
    description: payload.description || '',
    labels: [], projectKey: payload.projectKey || null, issueKey: null,
  });
  if (!matches.length) return 'No prior resolution found in team memory. Solve cold, then record the resolution.';
  return matches.map(m =>
    `${m.key} (match ${Math.round(m.score * 100)}%, reusable: ${m.reusable ? 'yes' : 'review first'}): ${m.summary}\nResolution: ${m.resolution}`
  ).join('\n\n');
}
