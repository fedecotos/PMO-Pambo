const PROMPT = `You are an expert project manager at a consulting firm. Analyze this contract/SOW and extract structured data. Respond ONLY with valid JSON (no markdown, no backticks):
{
  "client": "Client name",
  "projectName": "Project name",
  "startDate": "YYYY-MM-DD",
  "endDate": "YYYY-MM-DD",
  "totalBudget": 0,
  "overview": "2-3 sentence overview",
  "objectives": ["obj1","obj2"],
  "scope": ["item1","item2"],
  "assumptions": ["a1","a2"],
  "phases": [{"name":"Phase","weeks":4,"pct":20}],
  "governance": {"steeringCommittee":"","sprintReviews":"","dailyStandups":"","escalationPath":"","changeRequest":""},
  "risks": [{"id":1,"risk":"desc","probability":"High/Medium/Low","impact":"Critical/High/Medium/Low","mitigation":"plan","owner":"TBD","status":"Open"}],
  "raci": [{"task":"task","R":"role","A":"role","C":"role","I":"role"}],
  "backlog": [{"id":"PRJ-001","title":"Feature","points":8,"sprint":1,"status":"To Do","assignee":"TBD"}]
}
Generate at least 5 risks, 6 RACI items, and 8 backlog items. Phases must sum to 100%.`;

export async function analyzeContract(content, fileType = 'text') {
  try {
    const messages = [{
      role: 'user',
      content: fileType === 'pdf'
        ? [
            { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: content } },
            { type: 'text', text: PROMPT }
          ]
        : `${PROMPT}\n\nDocument:\n\n${content}`
    }];

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 4096, messages }),
    });

    if (!res.ok) throw new Error(`API ${res.status}`);
    const data = await res.json();
    const text = data.content.filter(b => b.type === 'text').map(b => b.text).join('');
    const parsed = JSON.parse(text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim());
    return { success: true, data: parsed };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

export function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error('Read failed'));
    r.readAsText(file);
  });
}

export function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result.split(',')[1]);
    r.onerror = () => reject(new Error('Read failed'));
    r.readAsDataURL(file);
  });
}

export function transformContractData(d) {
  return {
    sow: {
      client: d.client || 'Unknown', projectName: d.projectName || 'New Project',
      startDate: d.startDate || '', endDate: d.endDate || '',
      totalBudget: d.totalBudget || 0, budgetSpent: 0,
      phases: d.phases || [], scope: d.scope || [], assumptions: d.assumptions || [],
      overview: d.overview || '', objectives: d.objectives || [],
      governance: d.governance || {},
    },
    risks: (d.risks || []).map((r, i) => ({ ...r, id: r.id || i + 1, status: r.status || 'Open' })),
    raci: d.raci || [],
    backlog: (d.backlog || []).map((b, i) => ({
      ...b, id: b.id || `PRJ-${String(i+1).padStart(3,'0')}`,
      status: b.status || 'To Do', assignee: b.assignee || 'TBD',
    })),
  };
}
