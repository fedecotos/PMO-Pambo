export async function getAIResponse(message, projectData) {
  const ctx = projectData ? JSON.stringify({
    client: projectData.sow?.client,
    project: projectData.sow?.projectName,
    budget: projectData.sow?.totalBudget,
    spent: projectData.sow?.budgetSpent,
    phases: projectData.sow?.phases,
    scope: projectData.sow?.scope,
    risks: projectData.risks,
    raci: projectData.raci,
    backlog: projectData.backlog,
    team: projectData.epgm?.resources?.map(r => ({ name: r.name, role: r.role, hours: r.hours, allocation: r.allocation })),
    starterTasks: projectData.starterTasks,
  }) : 'No project loaded';

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: `You are an AI Project Management Assistant. You have access to all project data within this tool. Answer questions by searching the project data provided. Be concise and actionable. Reference specific data points.\n\nProject data:\n${ctx}`,
        messages: [{ role: 'user', content: message }],
      }),
    });
    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    return data.content.filter(b => b.type === 'text').map(b => b.text).join('');
  } catch {
    return getLocalResponse(message, projectData);
  }
}

function getLocalResponse(msg, pd) {
  const l = msg.toLowerCase();
  const c = pd?.sow?.client || 'the client';
  if (l.includes('status') || l.includes('report')) return `Weekly status for ${c}: Sprint progress on track. ${pd?.risks?.filter(r=>r.status==='Open').length||0} open risks. Budget at ${pd?.sow?.totalBudget ? ((pd.sow.budgetSpent/pd.sow.totalBudget)*100).toFixed(1) : 0}% burned.`;
  if (l.includes('risk')) return `${pd?.risks?.filter(r=>r.status==='Open').length||0} open risks. Top: ${pd?.risks?.[0]?.risk||'None identified'}. Mitigation: ${pd?.risks?.[0]?.mitigation||'N/A'}.`;
  if (l.includes('budget')) return `Total: $${((pd?.sow?.totalBudget||0)/1e6).toFixed(2)}M. Burned: $${((pd?.sow?.budgetSpent||0)/1e3).toFixed(0)}K (${pd?.sow?.totalBudget?((pd.sow.budgetSpent/pd.sow.totalBudget)*100).toFixed(1):0}%).`;
  if (l.includes('team') || l.includes('resource')) return `${pd?.epgm?.resources?.length||0} resources. Total hours: ${pd?.epgm?.totalHours||0}. Blended rate: $${pd?.epgm?.blendedRate||0}/hr.`;
  if (l.includes('backlog')) return `${pd?.backlog?.length||0} items. Done: ${pd?.backlog?.filter(b=>b.status==='Done').length||0}. In Progress: ${pd?.backlog?.filter(b=>b.status==='In Progress').length||0}.`;
  if (l.includes('starter') || l.includes('onboard')) return `${pd?.starterTasks?.filter(t=>t.status==='completed').length||0}/${pd?.starterTasks?.length||0} starter tasks completed.`;
  return `I can search across your project data — try asking about risks, budget, team allocation, backlog, or starter tasks.`;
}
