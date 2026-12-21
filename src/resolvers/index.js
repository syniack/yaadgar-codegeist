import ResolverModule from '@forge/resolver';
import api, { route } from '@forge/api';
import { adfToText } from '../core/similarity.js';
import { findResolutions } from '../core/service.js';

const Resolver = ResolverModule.default || ResolverModule;
const resolver = new Resolver();

resolver.define('getMatches', async ({ context }) => {
  const issueKey = context.extension.issue.key;
  const res = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,description,labels,project`);
  const issue = await res.json();
  return findResolutions({
    summary: issue.fields.summary,
    description: adfToText(issue.fields.description),
    labels: issue.fields.labels || [],
    projectKey: issue.fields.project?.key,
    issueKey,
  });
});

export const handler = resolver.getDefinitions();
