import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Text, Heading, Stack, Badge, Spinner } from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [data, setData] = useState(null);
  useEffect(() => { invoke('getMatches').then(setData).catch(() => setData({ matches: [] })); }, []);
  if (!data) return <Spinner />;
  if (!data.matches.length) return (
    <Stack space="space.100">
      <Heading size="small">Yaadgar — team memory</Heading>
      <Text>No prior resolution matches this issue yet. Solve it, resolve it, and Yaadgar will remember for the next teammate.</Text>
    </Stack>);
  return (
    <Stack space="space.150">
      <Heading size="small">Solved before? Yaadgar remembers</Heading>
      {data.matches.map(m => (
        <Stack key={m.key} space="space.050">
          <Text><Badge appearance={m.reusable ? 'added' : 'default'}>{Math.round(m.score * 100)}% match</Badge> {m.key}: {m.summary}</Text>
          <Text>{m.resolution}</Text>
          <Text>Resolved by {m.resolvedBy}{m.reuseCount ? ` · reused ${m.reuseCount} times` : ''} · shared terms: {m.sharedTerms.join(', ')}</Text>
        </Stack>))}
      <Text>Memory: {data.memorySize} resolved issues ({data.liveCount} live from this project).</Text>
    </Stack>);
};

ForgeReconciler.render(<React.StrictMode><App /></React.StrictMode>);
