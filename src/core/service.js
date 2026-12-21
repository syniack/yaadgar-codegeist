import api, { route } from '@forge/api';
import { rankMatches, adfToText } from './similarity.js';
import { SEED_RESOLUTIONS } from './seed.js';

async function fetchResolved(projectKey, excludeKey) {
  try {
    const jql = `project = "${projectKey}" AND statusCategory = Done ORDER BY updated DESC`;
    const res = await api.asUser().requestJira(route`/rest/api/3/search/jql`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jql, maxResults: 50,
        fields: ['summary', 'description', 'labels', 'resolution', 'assignee'] }),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.issues || []).filter(i => i.key !== excludeKey).map(i => ({
      key: i.key,
      summary: i.fields.summary,
      description: adfToText(i.fields.description).slice(0, 1000),
      labels: i.fields.labels || [],
      resolution: i.fields.resolution?.name || 'Resolved (see issue for details)',
      resolvedBy: i.fields.assignee?.displayName || 'Team',
      reuseCount: 0, live: true,
    }));
  } catch { return []; }
}

export async function findResolutions({ summary, description, labels, projectKey, issueKey }) {
  const live = projectKey ? await fetchResolved(projectKey, issueKey) : [];
  const records = [...live, ...SEED_RESOLUTIONS];
  const matches = rankMatches({ summary, description, labels }, records);
  return { matches, memorySize: records.length, liveCount: live.length };
}
