import{useState,useRef,useEffect,Fragment,useCallback}from'react';
import{C,OPPORTUNITIES,buildProject}from'./data/demoData';

/* ═══ ICONS ═══ */
const I={grid:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>,folder:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg>,users:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/></svg>,chart:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>,link:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>,sparkle:<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 3v1m0 16v1m9-9h-1M4 12H3"/></svg>,send:<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,x:<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,check:<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>,dl:<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,chev:<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>,dot:c=><span style={{width:6,height:6,borderRadius:'50%',background:c,display:'inline-block',flexShrink:0}}/>,sync:<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10"/></svg>,plus:<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>};

/* ═══ UI PRIMITIVES ═══ */
const Badge=({children,color=C.forest})=><span style={{display:'inline-flex',alignItems:'center',gap:3,padding:'2px 7px',borderRadius:4,fontSize:9,fontWeight:600,color,background:`${color}12`,whiteSpace:'nowrap'}}>{children}</span>;
const Btn=({children,onClick,v='primary',icon,s='sm'})=>{const S={primary:{bg:C.forest,c:C.white,bd:'none'},secondary:{bg:'transparent',c:C.forest,bd:`1.5px solid ${C.forest}`},ghost:{bg:'transparent',c:C.slate,bd:`1px solid ${C.sandDark}`}};const{bg,c,bd}=S[v]||S.primary;return<button onClick={onClick} style={{background:bg,color:c,border:bd,padding:s==='sm'?'4px 10px':'7px 14px',fontSize:10,borderRadius:5,fontWeight:600,cursor:'pointer',display:'inline-flex',alignItems:'center',gap:4,fontFamily:'inherit'}}>{icon}{children}</button>};
const Bar=({value,max=100,color=C.emerald,h=4})=><div style={{height:h,borderRadius:h,background:`${color}15`,overflow:'hidden',width:'100%'}}><div style={{width:`${Math.min((value/max)*100,100)}%`,height:'100%',borderRadius:h,background:color,transition:'width .5s'}}/></div>;
const Card=({children,style})=><div style={{background:C.white,borderRadius:8,padding:14,border:`1px solid ${C.sandDark}`,...style}}>{children}</div>;
const M=({label,value,sub,color=C.forest})=><div style={{background:C.white,borderRadius:8,padding:'12px 14px',border:`1px solid ${C.sandDark}`}}><div style={{fontSize:9,color:C.muted,fontWeight:700,letterSpacing:'.06em',textTransform:'uppercase',marginBottom:2}}>{label}</div><div style={{fontSize:18,fontWeight:700,color:C.charcoal,lineHeight:1.1}}>{value}</div>{sub&&<div style={{fontSize:10,color,marginTop:2,fontWeight:500}}>{sub}</div>}</div>;
const Pill=({children,active,onClick})=><button onClick={onClick} style={{padding:'5px 12px',borderRadius:5,border:'none',background:active?C.forest:'transparent',color:active?C.white:C.muted,fontSize:10,fontWeight:600,cursor:'pointer'}}>{children}</button>;
const ECell=({value,onChange,style})=>{const[e,setE]=useState(false);const[v,setV]=useState(value);const r=useRef();useEffect(()=>{if(e)r.current?.focus();},[e]);useEffect(()=>setV(value),[value]);if(e)return<input ref={r} value={v} onChange={x=>setV(x.target.value)} onBlur={()=>{setE(false);onChange(v);}} onKeyDown={x=>x.key==='Enter'&&(setE(false),onChange(v))} style={{width:'100%',padding:'3px 5px',border:`1px solid ${C.forest}`,borderRadius:3,fontSize:11,outline:'none',background:C.cream,...style}}/>;return<span onClick={()=>setE(true)} style={{cursor:'text',borderBottom:`1px dashed ${C.sandDark}`,...style}} title="Click to edit">{value}</span>};

/* ═══ APP ═══ */
export default function App(){
  const[nav,setNav]=useState('overview');
  const[p,setP]=useState(buildProject());
  const[selOpp,setSelOpp]=useState('OPP-001');
  const[overviewTab,setOverviewTab]=useState('description');
  const[teamSel,setTeamSel]=useState(null);
  const[reportTab,setReportTab]=useState('status');
  const[chatOpen,setChatOpen]=useState(true);
  const[msgs,setMsgs]=useState([{r:'ai',t:'Project loaded: Meridian Health Patient Portal. I can take actions — try:\n\n"Remove 8 hours from James Walker week 5"\n"Add risk about data migration"\n"Change Sarah Chen rate to 280"\n"Show budget summary"\n"Generate status report recommendations"'}]);

  const up=useCallback(fn=>setP(prev=>{const n=JSON.parse(JSON.stringify(prev));fn(n);return n;}),[]);

  // ─── AI ACTION ENGINE ───
  const aiAction=(msg)=>{
    const l=msg.toLowerCase();let reply='';let acted=false;

    // Edit weekly hours
    const hm=l.match(/(set|change|remove|add)\s+(\d+)\s*h(?:ou)?rs?\s+(?:from|for|to)\s+(\w[\w\s]*?)\s+week\s*(\d+)/i)
      ||l.match(/(set|change)\s+(\w[\w\s]*?)\s+week\s*(\d+)\s+to\s+(\d+)/i);
    if(hm){
      // Flexible parsing
      let name,week,hrs,action;
      if(l.match(/remove|add/)){
        action=hm[1];hrs=parseInt(hm[2]);name=hm[3].trim();week=parseInt(hm[4])-1;
      }else{
        action='set';name=hm[2].trim();week=parseInt(hm[3])-1;hrs=parseInt(hm[4]);
      }
      up(n=>{const m=n.team.find(t=>t.name.toLowerCase().includes(name.toLowerCase()));
        if(m&&m.weeklyHrs[week]!==undefined){
          if(action==='remove')m.weeklyHrs[week]=Math.max(0,m.weeklyHrs[week]-hrs);
          else if(action==='add')m.weeklyHrs[week]=Math.min(40,m.weeklyHrs[week]+hrs);
          else m.weeklyHrs[week]=Math.min(40,hrs);
        }});
      reply=`Updated ${name} week ${week+1}. Backlog hours grid refreshed.`;acted=true;
    }
    // Change rate
    else if(l.match(/change.*rate.*to\s+(\d+)/i)){
      const rm=l.match(/change\s+(\w[\w\s]*?)\s+rate\s+to\s+(\d+)/i);
      if(rm){up(n=>{const t=n.team.find(x=>x.name.toLowerCase().includes(rm[1].trim().toLowerCase()));if(t)t.rate=parseInt(rm[2]);});reply=`Rate updated. Financial tracker recalculated.`;acted=true;}
    }
    // Add risk
    else if(l.includes('add')&&l.includes('risk')){
      const desc=msg.replace(/add\s*(a\s*)?(new\s*)?risk\s*(about|for|:)?\s*/i,'').trim()||'New risk';
      up(n=>{n.risks.push({id:n.risks.length+1,risk:desc,prob:'Medium',impact:'Medium',mitigation:'To be defined',owner:'Federico M.',status:'Open'});});
      reply=`Risk added: "${desc}". Visible in Risk Management tab.`;acted=true;
    }
    // Close risk
    else if(l.match(/close\s+risk\s+(\d+)/i)){
      const rid=parseInt(l.match(/close\s+risk\s+(\d+)/i)[1]);
      up(n=>{const r=n.risks.find(x=>x.id===rid);if(r)r.status='Closed';});
      reply=`Risk #${rid} closed.`;acted=true;
    }
    // Budget
    else if(l.includes('budget')||l.includes('financial')){
      const burn=((p.spent/p.budget)*100).toFixed(1);
      const weeklyBurn=p.team.reduce((s,t)=>{const wh=t.weeklyHrs.slice(0,6).reduce((a,b)=>a+b,0);return s+wh*t.rate;},0);
      reply=`Budget: $${(p.budget/1e6).toFixed(2)}M total\nSpent: $${(p.spent/1000).toFixed(0)}K (${burn}%)\nWeekly burn rate: ~$${(weeklyBurn/6/1000).toFixed(0)}K/wk\nMargin: ${p.financial.margin}%\nBlended rate: $${p.financial.blendedRate}/hr`;
    }
    // Team summary
    else if(l.includes('team')||l.includes('resource')){
      reply=p.team.map(t=>`${t.name} | ${t.role} | ${t.shore} | $${t.rate}/hr | ${t.consumed}/${t.totalHrs}hrs | ${t.alloc}%`).join('\n');
    }
    // Status / overview
    else if(l.includes('status')||l.includes('overview')||l.includes('summary')){
      reply=`${p.name}\nClient: ${p.client}\nType: ${p.type} | Budget: $${(p.budget/1e6).toFixed(2)}M (${((p.spent/p.budget)*100).toFixed(1)}% burned)\nTimeline: ${p.phases.reduce((s,x)=>s+x.weeks,0)} weeks\nTeam: ${p.team.length} (${p.team.reduce((s,t)=>s+t.totalHrs,0).toLocaleString()} hrs)\nOpen Risks: ${p.risks.filter(r=>r.status==='Open').length}\nBacklog: ${p.backlog.filter(b=>b.status==='Done').length}/${p.backlog.length} done (${p.backlog.reduce((s,b)=>s+b.points,0)} pts)`;
    }
    // Recommendations
    else if(l.includes('recommend')||l.includes('suggest')||l.includes('generate')){
      reply=`AI Recommendations:\n\n1. Budget burn 1.2% ahead — reduce BA allocation to 40% in Sprint 2\n2. James Walker has 1 overdue task — redistribute MHSP-002 or extend Sprint 1\n3. EHR API risk (R-001) is High/High — schedule demo with client IT by Tuesday\n4. Sprint 1 velocity 18/26 pts — may need to carry 1 item to Sprint 2\n5. Priya Sharma exits Week 20 — schedule UX handoff documentation by Week 18\n6. David Kim starts Week 15 — begin QA planning and test case prep by Week 13\n7. Consider adding HIPAA security audit milestone before telehealth module`;
    }
    // Deliverables
    else if(l.includes('deliverable')){
      reply=p.deliverables.map(d=>`${d.status==='Delivered'?'[done]':d.status==='In Progress'?'[active]':'[pending]'} ${d.name} — ${d.due} (${d.assignee})`).join('\n');
    }
    // Change allocation
    else if(l.match(/change.*alloc.*to\s+(\d+)/i)){
      const am=l.match(/change\s+(\w[\w\s]*?)\s+alloc\w*\s+to\s+(\d+)/i);
      if(am){up(n=>{const t=n.team.find(x=>x.name.toLowerCase().includes(am[1].trim().toLowerCase()));if(t)t.alloc=parseInt(am[2]);});reply=`Allocation updated.`;acted=true;}
    }
    // Backlog
    else if(l.includes('backlog')||l.includes('sprint')){
      const sprints=[...new Set(p.backlog.map(b=>b.sprint))].sort();
      reply=sprints.map(s=>{const items=p.backlog.filter(b=>b.sprint===s);return`Sprint ${s}: ${items.length} items, ${items.reduce((a,b)=>a+b.points,0)} pts\n${items.map(i=>`  ${i.id} ${i.title} [${i.status}] — ${i.assignee}`).join('\n')}`}).join('\n\n');
    }
    // Risks
    else if(l.includes('risk')){
      reply=p.risks.map(r=>`[${r.status}] R-${String(r.id).padStart(3,'0')}: ${r.risk}\n  P:${r.prob} I:${r.impact} — ${r.owner}\n  Mitigation: ${r.mitigation}`).join('\n\n');
    }
    // Help
    else{
      reply=`I can:\n- Edit hours: "Remove 8 hours from James Walker week 5"\n- Edit rates: "Change Sarah Chen rate to 280"\n- Edit allocation: "Change Marcus allocation to 80"\n- Manage risks: "Add risk about..." / "Close risk 3"\n- Reports: "Show budget" / "Show team" / "Show deliverables" / "Show backlog"\n- Insights: "Recommend" / "Generate status report recommendations"`;
    }
    return{reply,acted};
  };

  const sendChat=(msg)=>{
    if(!msg.trim())return;
    setMsgs(prev=>[...prev,{r:'user',t:msg}]);
    const{reply,acted}=aiAction(msg);
    setTimeout(()=>setMsgs(prev=>[...prev,{r:'ai',t:reply,acted}]),200);
  };

  return(
    <div style={{display:'flex',height:'100vh',width:'100%',background:C.sand,overflow:'hidden',fontFamily:"'DM Sans',system-ui,sans-serif",fontSize:12,color:C.charcoal}}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet"/>

      {/* SIDEBAR */}
      <aside style={{width:200,minWidth:200,background:C.charcoal,display:'flex',flexDirection:'column',flexShrink:0}}>
        <div style={{padding:'16px 16px 12px',borderBottom:'1px solid #fff1'}}>
          <div style={{fontSize:14,fontWeight:700,color:C.white,lineHeight:1.2}}>APM Assistant</div>
          <div style={{fontSize:9,color:'#fff5',marginTop:3}}>AI-Powered Project Management</div>
        </div>
        <div style={{padding:'10px 14px',borderBottom:'1px solid #fff1'}}>
          <div style={{fontSize:8,color:'#fff3',fontWeight:700,letterSpacing:'.12em',marginBottom:4}}>PROJECT</div>
          <select value={selOpp} onChange={e=>{setSelOpp(e.target.value);setP(buildProject());}} style={{width:'100%',padding:'5px 7px',borderRadius:4,border:'1px solid #fff2',background:'#fff1',color:C.white,fontSize:10,outline:'none'}}>{OPPORTUNITIES.map(o=><option key={o.id} value={o.id} style={{background:C.charcoal}}>{o.name.split('—')[0]}</option>)}</select>
        </div>
        <nav style={{flex:1,padding:'8px 6px',display:'flex',flexDirection:'column',gap:1}}>
          {[{id:'dashboard',l:'Dashboard',i:I.grid},{id:'overview',l:'Project Overview',i:I.folder},{id:'team',l:'Team',i:I.users},{id:'reports',l:'Reports',i:I.chart},{id:'integrations',l:'Integrations',i:I.link}].map(n=><button key={n.id} onClick={()=>setNav(n.id)} style={{display:'flex',alignItems:'center',gap:9,padding:'8px 10px',borderRadius:6,border:'none',cursor:'pointer',background:nav===n.id?'#fff1':'transparent',color:nav===n.id?C.white:'#fff9',fontSize:11,fontWeight:nav===n.id?600:400,width:'100%',textAlign:'left',fontFamily:'inherit'}}><span style={{opacity:nav===n.id?1:.5}}>{n.i}</span>{n.l}</button>)}
        </nav>
        <div style={{padding:'8px 6px',borderTop:'1px solid #fff1'}}>
          <button onClick={()=>setChatOpen(!chatOpen)} style={{display:'flex',alignItems:'center',gap:8,width:'100%',padding:'8px 10px',borderRadius:6,border:'none',background:chatOpen?'#00C98D25':'#00C98D12',color:C.emeraldLight,fontSize:11,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>{I.sparkle} AI Assistant</button>
        </div>
      </aside>

      {/* MAIN + CHAT */}
      <div style={{flex:1,display:'flex',flexDirection:'column',overflow:'hidden',minWidth:0}}>
        <header style={{padding:'9px 18px',background:C.white,borderBottom:`1px solid ${C.sandDark}`,display:'flex',justifyContent:'space-between',alignItems:'center',flexShrink:0}}>
          <div><div style={{fontSize:14,fontWeight:700}}>{p.name}</div><span style={{fontSize:10,color:C.muted}}>{p.client} — {p.projectNumber}</span></div>
          <div style={{display:'flex',gap:8,alignItems:'center'}}><Badge color={C.success}>{I.dot(C.success)} On Track</Badge><Badge color={C.info}>{p.type}</Badge><div style={{width:26,height:26,borderRadius:'50%',background:C.forest,display:'flex',alignItems:'center',justifyContent:'center',color:C.white,fontSize:9,fontWeight:600}}>FM</div></div>
        </header>
        <div style={{flex:1,display:'flex',overflow:'hidden'}}>
          <main style={{flex:1,overflow:'auto',padding:18}}>
            {nav==='dashboard'&&<Dashboard p={p}/>}
            {nav==='overview'&&<Overview p={p} up={up} tab={overviewTab} setTab={setOverviewTab}/>}
            {nav==='team'&&<Team p={p} sel={teamSel} setSel={setTeamSel}/>}
            {nav==='reports'&&<Reports p={p} tab={reportTab} setTab={setReportTab}/>}
            {nav==='integrations'&&<Integrations p={p}/>}
          </main>
          {chatOpen&&<ChatPanel msgs={msgs} onSend={sendChat} onClose={()=>setChatOpen(false)}/>}
        </div>
      </div>
    </div>
  );
}

/* ═══ CHAT PANEL ═══ */
function ChatPanel({msgs,onSend,onClose}){
  const[input,setInput]=useState('');const endRef=useRef();
  useEffect(()=>{endRef.current?.scrollIntoView({behavior:'smooth'});},[msgs]);
  const send=()=>{if(input.trim()){onSend(input.trim());setInput('');}};
  return<div style={{width:340,borderLeft:`1px solid ${C.sandDark}`,background:C.white,display:'flex',flexDirection:'column',flexShrink:0}}>
    <div style={{padding:'10px 14px',background:C.charcoal,display:'flex',justifyContent:'space-between',alignItems:'center',flexShrink:0}}>
      <div style={{display:'flex',gap:7,alignItems:'center'}}><span style={{color:C.emeraldLight}}>{I.sparkle}</span><div style={{fontSize:12,fontWeight:700,color:C.white}}>AI Assistant</div></div>
      <button onClick={onClose} style={{background:'#fff2',border:'none',color:C.white,width:22,height:22,borderRadius:4,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>{I.x}</button>
    </div>
    <div style={{padding:'6px 10px',borderBottom:`1px solid ${C.sandDark}`,display:'flex',gap:4,flexWrap:'wrap',flexShrink:0}}>
      {['Show budget','Show risks','Recommend','Show team','Show backlog'].map(q=><button key={q} onClick={()=>onSend(q)} style={{padding:'3px 8px',borderRadius:3,border:`1px solid ${C.sandDark}`,background:C.cream,color:C.slate,fontSize:9,fontWeight:500,cursor:'pointer',fontFamily:'inherit'}}>{q}</button>)}
    </div>
    <div style={{flex:1,overflow:'auto',padding:10,display:'flex',flexDirection:'column',gap:7}}>
      {msgs.map((m,i)=><div key={i} style={{display:'flex',justifyContent:m.r==='user'?'flex-end':'flex-start'}}>
        <div style={{maxWidth:'88%',padding:'7px 10px',borderRadius:8,background:m.r==='user'?C.charcoal:C.sand,color:m.r==='user'?C.white:C.charcoal,fontSize:11,lineHeight:1.5,whiteSpace:'pre-wrap',borderBottomRightRadius:m.r==='user'?2:8,borderBottomLeftRadius:m.r==='ai'?2:8}}>
          {m.t}{m.acted&&<div style={{marginTop:4,padding:'2px 6px',borderRadius:3,background:`${C.success}15`,color:C.success,fontSize:9,fontWeight:600,display:'inline-flex',alignItems:'center',gap:3}}>{I.check} Done</div>}
        </div>
      </div>)}
      <div ref={endRef}/>
    </div>
    <div style={{padding:'8px 10px',borderTop:`1px solid ${C.sandDark}`,display:'flex',gap:5,flexShrink:0}}>
      <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Type a command..." style={{flex:1,padding:'7px 9px',borderRadius:5,border:`1px solid ${C.sandDark}`,fontSize:11,outline:'none',background:C.cream,fontFamily:'inherit'}}/>
      <button onClick={send} style={{width:32,height:32,borderRadius:5,border:'none',background:C.charcoal,color:C.white,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>{I.send}</button>
    </div>
  </div>;
}

/* ═══ DASHBOARD ═══ */
function Dashboard({p}){
  const burn=((p.spent/p.budget)*100).toFixed(1);const tHrs=p.team.reduce((s,t)=>s+t.totalHrs,0);const cHrs=p.team.reduce((s,t)=>s+t.consumed,0);
  return<div style={{display:'flex',flexDirection:'column',gap:14}}>
    <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:10}}>
      <M label="Budget" value={`$${(p.budget/1e6).toFixed(1)}M`} sub={`${burn}% burned`} color={burn>15?C.warning:C.success}/>
      <M label="Timeline" value={`${p.phases.reduce((s,x)=>s+x.weeks,0)}wk`} sub="On schedule" color={C.success}/>
      <M label="Team" value={p.team.length} sub={`${cHrs}/${tHrs} hrs`} color={C.info}/>
      <M label="Risks" value={p.risks.filter(r=>r.status==='Open').length} color={C.danger}/>
      <M label="Backlog" value={`${p.backlog.filter(b=>b.status==='Done').length}/${p.backlog.length}`} sub={`${p.backlog.reduce((s,b)=>s+b.points,0)} pts`} color={C.info}/>
    </div>
    <div style={{display:'grid',gridTemplateColumns:'3fr 1fr',gap:10}}>
      <Card><div style={{fontSize:12,fontWeight:700,marginBottom:8}}>Timeline & Milestones</div><div style={{display:'flex',gap:2,marginBottom:10}}>{p.phases.map((ph,i)=><div key={i} style={{flex:ph.weeks,padding:'7px 3px',borderRadius:4,textAlign:'center',background:ph.progress>0?`${C.forest}10`:C.sand,border:ph.progress>50?`1.5px solid ${C.forest}`:`1px solid ${C.sandDark}`,position:'relative',minWidth:35}}><div style={{fontSize:8,fontWeight:600,color:ph.progress>0?C.forest:C.slate,lineHeight:1.2}}>{ph.name}</div>{ph.progress>50&&<div style={{position:'absolute',top:-5,left:'50%',transform:'translateX(-50%)',background:C.forest,color:C.white,fontSize:7,padding:'0px 4px',borderRadius:3,fontWeight:600}}>NOW</div>}</div>)}</div>
        <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{p.milestones.map((m,i)=><Badge key={i} color={m.status==='done'?C.success:m.status==='upcoming'?C.info:C.muted}>Wk{m.week}: {m.name}</Badge>)}</div></Card>
      <Card><div style={{fontSize:12,fontWeight:700,marginBottom:8}}>Budget</div><Bar value={p.spent} max={p.budget} color={burn>15?C.warning:C.emerald} h={6}/><div style={{display:'flex',justifyContent:'space-between',fontSize:10,marginTop:4,color:C.slate}}><span>${(p.spent/1000).toFixed(0)}K</span><span>${(p.budget/1e6).toFixed(2)}M</span></div></Card>
    </div>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
      <Card><div style={{fontSize:12,fontWeight:700,marginBottom:8}}>Deliverables</div>{p.deliverables.slice(0,6).map((d,i)=><div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'4px 0',borderBottom:i<5?`1px solid ${C.sandDark}`:'none',fontSize:11}}><span>{d.name}</span><Badge color={d.status==='Delivered'?C.success:d.status==='In Progress'?C.info:C.muted}>{d.status}</Badge></div>)}</Card>
      <Card><div style={{fontSize:12,fontWeight:700,marginBottom:8}}>Team Hours</div>{p.team.slice(0,5).map((t,i)=><div key={i} style={{marginBottom:6}}><div style={{display:'flex',justifyContent:'space-between',fontSize:10,marginBottom:2}}><span>{t.name}</span><span style={{color:C.muted}}>{t.consumed}/{t.totalHrs}</span></div><Bar value={t.consumed} max={t.totalHrs} color={t.consumed/t.totalHrs>.8?C.warning:C.emerald}/></div>)}</Card>
    </div>
  </div>;
}

/* ═══ PROJECT OVERVIEW — all sub-tabs ═══ */
function Overview({p,up,tab,setTab}){
  return<div style={{display:'flex',flexDirection:'column',gap:12}}>
    <div style={{display:'flex',gap:2,background:C.sand,borderRadius:6,padding:2,flexWrap:'wrap'}}>
      {[['description','Description'],['deliverables','Deliverables'],['timeline','Timeline'],['team','Team Composition'],['backlog','Backlog Hours'],['financial','Financial Tracker'],['raci','RACI'],['calm','CALM'],['risks','Risk Management']].map(([id,l])=><Pill key={id} active={tab===id} onClick={()=>setTab(id)}>{l}</Pill>)}
    </div>

    {tab==='description'&&<Card>
      <div style={{fontSize:13,fontWeight:700,marginBottom:8}}>Project Description</div>
      <textarea value={p.description} onChange={e=>up(n=>{n.description=e.target.value;})} style={{width:'100%',minHeight:80,padding:8,borderRadius:5,border:`1px solid ${C.sandDark}`,fontSize:11,lineHeight:1.5,resize:'vertical',outline:'none',fontFamily:'inherit',background:C.cream}}/>
      <div style={{fontSize:12,fontWeight:700,marginTop:14,marginBottom:6}}>Scope</div>
      {p.scope.map((s,i)=><div key={i} style={{display:'flex',gap:6,alignItems:'center',marginBottom:3}}>{I.dot(C.emerald)}<ECell value={s} onChange={v=>up(n=>{n.scope[i]=v;})} style={{fontSize:11}}/></div>)}
      <div style={{fontSize:12,fontWeight:700,marginTop:14,marginBottom:6}}>Governance</div>
      {Object.entries(p.governance).map(([k,v])=><div key={k} style={{fontSize:11,marginBottom:3,color:C.slate}}><strong>{k.replace(/([A-Z])/g,' $1').trim()}:</strong> {v}</div>)}
    </Card>}

    {tab==='deliverables'&&<Card>
      <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}><div style={{fontSize:13,fontWeight:700}}>Deliverables</div><Btn v="ghost" icon={I.dl} s="sm">Export</Btn></div>
      <table style={{width:'100%',borderCollapse:'collapse',fontSize:11}}><thead><tr style={{background:C.forest}}>{['Deliverable','Due','Status','Assignee'].map(h=><th key={h} style={{padding:'6px 8px',color:C.white,fontWeight:600,fontSize:9,textAlign:'left'}}>{h}</th>)}</tr></thead>
      <tbody>{p.deliverables.map((d,i)=><tr key={i} style={{background:i%2?C.white:C.cream}}><td style={{padding:'6px 8px',borderBottom:`1px solid ${C.sandDark}`}}><ECell value={d.name} onChange={v=>up(n=>{n.deliverables[i].name=v;})}/></td><td style={{padding:'6px 8px',borderBottom:`1px solid ${C.sandDark}`}}>{d.due}</td><td style={{padding:'6px 8px',borderBottom:`1px solid ${C.sandDark}`}}><Badge color={d.status==='Delivered'?C.success:d.status==='In Progress'?C.info:C.muted}>{d.status}</Badge></td><td style={{padding:'6px 8px',borderBottom:`1px solid ${C.sandDark}`}}>{d.assignee}</td></tr>)}</tbody></table>
    </Card>}

    {tab==='timeline'&&<Card>
      <div style={{fontSize:13,fontWeight:700,marginBottom:8}}>Timeline & Milestones</div>
      <div style={{display:'flex',gap:2,marginBottom:14}}>{p.phases.map((ph,i)=><div key={i} style={{flex:ph.weeks,padding:'8px 4px',borderRadius:5,textAlign:'center',background:ph.progress>0?`${C.forest}10`:C.sand,border:ph.progress>50?`1.5px solid ${C.forest}`:`1px solid ${C.sandDark}`,position:'relative'}}><div style={{fontSize:9,fontWeight:600,color:ph.progress>0?C.forest:C.slate}}>{ph.name}</div><div style={{fontSize:8,color:C.muted}}>{ph.weeks}w / {ph.pct}% / {ph.progress}% done</div></div>)}</div>
      <div style={{fontSize:12,fontWeight:700,marginBottom:6}}>Milestones</div>
      <table style={{width:'100%',borderCollapse:'collapse',fontSize:11}}><thead><tr style={{background:C.forest}}>{['Milestone','Week','Status'].map(h=><th key={h} style={{padding:'5px 8px',color:C.white,fontWeight:600,fontSize:9,textAlign:'left'}}>{h}</th>)}</tr></thead>
      <tbody>{p.milestones.map((m,i)=><tr key={i} style={{background:i%2?C.white:C.cream}}><td style={{padding:'5px 8px',borderBottom:`1px solid ${C.sandDark}`}}>{m.name}</td><td style={{padding:'5px 8px',borderBottom:`1px solid ${C.sandDark}`}}>Week {m.week}</td><td style={{padding:'5px 8px',borderBottom:`1px solid ${C.sandDark}`}}><Badge color={m.status==='done'?C.success:m.status==='upcoming'?C.info:C.muted}>{m.status}</Badge></td></tr>)}</tbody></table>
    </Card>}

    {tab==='team'&&<Card>
      <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}><div style={{fontSize:13,fontWeight:700}}>Team Composition</div><Btn v="ghost" icon={I.dl} s="sm">Export</Btn></div>
      <table style={{width:'100%',borderCollapse:'collapse',fontSize:11}}><thead><tr style={{background:C.forest}}>{['Name','Role','Shore','Rate','Alloc','Total Hrs','Consumed','Skills'].map(h=><th key={h} style={{padding:'5px 7px',color:C.white,fontWeight:600,fontSize:9,textAlign:'left'}}>{h}</th>)}</tr></thead>
      <tbody>{p.team.map((t,i)=><tr key={i} style={{background:i%2?C.white:C.cream}}>
        <td style={{padding:'5px 7px',borderBottom:`1px solid ${C.sandDark}`,fontWeight:600}}><div style={{display:'flex',alignItems:'center',gap:6}}><div style={{width:22,height:22,borderRadius:'50%',background:t.color,display:'flex',alignItems:'center',justifyContent:'center',color:C.white,fontSize:8,fontWeight:700,flexShrink:0}}>{t.avatar}</div>{t.name}</div></td>
        <td style={{padding:'5px 7px',borderBottom:`1px solid ${C.sandDark}`}}>{t.role}</td>
        <td style={{padding:'5px 7px',borderBottom:`1px solid ${C.sandDark}`}}><Badge color={t.shore==='Onshore'?C.forest:t.shore==='Nearshore'?C.info:C.warning}>{t.shore}</Badge></td>
        <td style={{padding:'5px 7px',borderBottom:`1px solid ${C.sandDark}`,fontFamily:'var(--mono,monospace)',fontSize:10}}><ECell value={`$${t.rate}`} onChange={v=>up(n=>{n.team[i].rate=parseInt(v.replace('$',''))||t.rate;})} style={{fontSize:10}}/></td>
        <td style={{padding:'5px 7px',borderBottom:`1px solid ${C.sandDark}`}}>{t.alloc}%</td>
        <td style={{padding:'5px 7px',borderBottom:`1px solid ${C.sandDark}`}}>{t.totalHrs}</td>
        <td style={{padding:'5px 7px',borderBottom:`1px solid ${C.sandDark}`}}>{t.consumed}</td>
        <td style={{padding:'5px 7px',borderBottom:`1px solid ${C.sandDark}`}}><div style={{display:'flex',gap:3,flexWrap:'wrap'}}>{t.skills.slice(0,3).map((s,j)=><Badge key={j} color={C.slate}>{s}</Badge>)}</div></td>
      </tr>)}</tbody></table>
    </Card>}

    {tab==='backlog'&&<Card>
      <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}><div style={{fontSize:13,fontWeight:700}}>Backlog Hours by Week</div><div style={{display:'flex',gap:5}}><Btn v="ghost" icon={I.sync} s="sm">Push to Compass</Btn><Btn v="ghost" icon={I.dl} s="sm">Export</Btn></div></div>
      <div style={{overflowX:'auto'}}><table style={{width:'100%',borderCollapse:'collapse',fontSize:10,minWidth:700}}>
        <thead><tr style={{background:C.forest}}><th style={{padding:'5px 6px',color:C.white,fontWeight:600,fontSize:9,textAlign:'left',position:'sticky',left:0,background:C.forest,zIndex:1}}>Resource</th><th style={{padding:'5px 4px',color:C.white,fontSize:8}}>Rate</th>{Array.from({length:15},(_,i)=><th key={i} style={{padding:'5px 3px',color:C.white,fontSize:8,textAlign:'center',minWidth:34}}>W{i+1}</th>)}<th style={{padding:'5px 4px',color:C.white,fontSize:8}}>Tot</th><th style={{padding:'5px 4px',color:C.white,fontSize:8}}>$Cost</th></tr></thead>
        <tbody>{p.team.map((m,ri)=>{const weekCost=m.weeklyHrs.slice(0,15).reduce((s,h)=>s+h*m.rate,0);return<tr key={ri} style={{background:ri%2?C.white:C.cream}}>
          <td style={{padding:'4px 6px',fontSize:10,fontWeight:500,position:'sticky',left:0,background:ri%2?C.white:C.cream,zIndex:1}}>{m.name}</td>
          <td style={{padding:'4px',textAlign:'center',fontFamily:'var(--mono,monospace)',fontSize:9}}>${m.rate}</td>
          {Array.from({length:15},(_,wi)=>{const v=m.weeklyHrs[wi]||0;const int=v>0?v/40:0;return<td key={wi} style={{padding:0}}>
            <input type="number" value={v} onChange={e=>{const val=Math.min(Math.max(parseInt(e.target.value)||0,0),40);up(n=>{n.team[ri].weeklyHrs[wi]=val;});}} style={{width:'100%',padding:'3px 1px',border:'none',borderBottom:`1px solid ${C.sandDark}`,fontSize:9,textAlign:'center',background:v>0?`rgba(0,77,61,${int*.55+.04})`:'transparent',color:int>.5?C.white:C.charcoal,outline:'none',fontFamily:'var(--mono,monospace)'}}/>
          </td>})}
          <td style={{padding:'4px',textAlign:'center',fontWeight:600,fontSize:9}}>{m.weeklyHrs.slice(0,15).reduce((s,h)=>s+h,0)}</td>
          <td style={{padding:'4px',textAlign:'center',fontSize:9,fontFamily:'var(--mono,monospace)'}}>${(weekCost/1000).toFixed(0)}K</td>
        </tr>})}</tbody>
        <tfoot><tr style={{background:`${C.forest}08`,fontWeight:700}}><td style={{padding:'5px 6px',position:'sticky',left:0,background:`${C.forest}08`}}>TOTAL</td><td></td>{Array.from({length:15},(_,wi)=><td key={wi} style={{textAlign:'center',fontSize:9}}>{p.team.reduce((s,m)=>s+(m.weeklyHrs[wi]||0),0)}</td>)}<td style={{textAlign:'center',fontSize:9}}>{p.team.reduce((s,m)=>s+m.weeklyHrs.slice(0,15).reduce((a,b)=>a+b,0),0)}</td><td style={{textAlign:'center',fontSize:9}}>${(p.team.reduce((s,m)=>s+m.weeklyHrs.slice(0,15).reduce((a,h)=>a+h*m.rate,0),0)/1000).toFixed(0)}K</td></tr></tfoot>
      </table></div>
    </Card>}

    {tab==='financial'&&<div style={{display:'flex',flexDirection:'column',gap:10}}>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10}}>
        <M label="Contract" value={`$${(p.budget/1e6).toFixed(2)}M`} color={C.forest}/>
        <M label="Spent" value={`$${(p.spent/1000).toFixed(0)}K`} sub={`${((p.spent/p.budget)*100).toFixed(1)}%`} color={C.info}/>
        <M label="Remaining" value={`$${((p.budget-p.spent)/1e6).toFixed(2)}M`} color={C.success}/>
        <M label="Margin" value={`${p.financial.margin}%`} sub={`$${p.financial.blendedRate}/hr blended`} color={C.forest}/>
      </div>
      <Card><div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}><div style={{fontSize:13,fontWeight:700}}>Budget by Phase</div><Btn v="ghost" icon={I.dl} s="sm">Export</Btn></div>
        {p.financial.byPhase.map((ph,i)=><div key={i} style={{marginBottom:7}}><div style={{display:'flex',justifyContent:'space-between',fontSize:10,marginBottom:2}}><span style={{fontWeight:500}}>{ph.name}</span><span style={{color:C.muted}}>${(ph.spent/1000).toFixed(0)}K / ${(ph.budget/1000).toFixed(0)}K</span></div><Bar value={ph.spent} max={ph.budget||1} color={ph.budget>0&&ph.spent/ph.budget>.9?C.warning:C.emerald}/></div>)}</Card>
      <Card><div style={{fontSize:13,fontWeight:700,marginBottom:8}}>Weekly Cost (Team Hours x Rate)</div>
        <div style={{display:'flex',gap:2,alignItems:'flex-end',height:80}}>{Array.from({length:15},(_,wi)=>{const cost=p.team.reduce((s,m)=>s+(m.weeklyHrs[wi]||0)*m.rate,0);const max=p.team.reduce((s,m)=>s+40*m.rate,0);return<div key={wi} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:2}}><div style={{width:'100%',background:C.emerald,borderRadius:'3px 3px 0 0',height:`${(cost/max)*100}%`,minHeight:2,transition:'height .3s'}}/><div style={{fontSize:7,color:C.muted}}>W{wi+1}</div></div>})}</div></Card>
    </div>}

    {tab==='raci'&&<Card><div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}><div style={{fontSize:13,fontWeight:700}}>RACI Matrix</div><Btn v="ghost" icon={I.dl} s="sm">Export</Btn></div>
      <table style={{width:'100%',borderCollapse:'collapse',fontSize:11}}><thead><tr style={{background:C.forest}}>{['Task','Responsible','Accountable','Consulted','Informed'].map(h=><th key={h} style={{padding:'5px 8px',color:C.white,fontWeight:600,fontSize:9,textAlign:'left'}}>{h}</th>)}</tr></thead>
      <tbody>{p.raci.map((r,i)=><tr key={i} style={{background:i%2?C.white:C.cream}}>{['task','R','A','C','I'].map(k=><td key={k} style={{padding:'5px 8px',borderBottom:`1px solid ${C.sandDark}`}}><ECell value={r[k]} onChange={v=>up(n=>{n.raci[i][k]=v;})}/></td>)}</tr>)}</tbody></table>
    </Card>}

    {tab==='calm'&&<Card><div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}><div style={{fontSize:13,fontWeight:700}}>CALM Matrix</div><Btn v="ghost" icon={I.dl} s="sm">Export</Btn></div>
      <table style={{width:'100%',borderCollapse:'collapse',fontSize:11}}><thead><tr style={{background:C.forest}}>{['Workstream','Lead','Accountable','Consulted','Managed'].map(h=><th key={h} style={{padding:'5px 8px',color:C.white,fontWeight:600,fontSize:9,textAlign:'left'}}>{h}</th>)}</tr></thead>
      <tbody>{p.calm.map((r,i)=><tr key={i} style={{background:i%2?C.white:C.cream}}>{['ws','lead','accountable','consulted','managed'].map(k=><td key={k} style={{padding:'5px 8px',borderBottom:`1px solid ${C.sandDark}`}}><ECell value={r[k]} onChange={v=>up(n=>{n.calm[i][k]=v;})}/></td>)}</tr>)}</tbody></table>
    </Card>}

    {tab==='risks'&&<Card><div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}><div style={{fontSize:13,fontWeight:700}}>Risk Management</div><div style={{display:'flex',gap:5}}><Btn v="ghost" icon={I.dl} s="sm">Export</Btn><Btn v="secondary" s="sm" icon={I.plus} onClick={()=>up(n=>{n.risks.push({id:n.risks.length+1,risk:'New risk',prob:'Medium',impact:'Medium',mitigation:'TBD',owner:'TBD',status:'Open'});})}>Add</Btn></div></div>
      {p.risks.map((r,i)=><div key={r.id} style={{padding:'9px 11px',borderRadius:6,border:`1px solid ${C.sandDark}`,marginBottom:5,background:r.status==='Closed'?`${C.success}04`:C.white}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:3}}>
          <div style={{display:'flex',gap:5,alignItems:'center',flex:1}}><span style={{fontSize:9,fontWeight:700,color:C.muted}}>R-{String(r.id).padStart(3,'0')}</span><ECell value={r.risk} onChange={v=>up(n=>{n.risks[i].risk=v;})} style={{fontSize:11,fontWeight:600}}/></div>
          <select value={r.status} onChange={e=>up(n=>{n.risks[i].status=e.target.value;})} style={{fontSize:9,padding:'2px 5px',borderRadius:3,border:`1px solid ${C.sandDark}`,color:r.status==='Open'?C.danger:r.status==='Monitoring'?C.warning:C.success,background:C.cream}}><option>Open</option><option>Monitoring</option><option>Closed</option></select>
        </div>
        <div style={{display:'flex',gap:8,fontSize:10,color:C.muted,marginBottom:3}}>
          <span>P:<select value={r.prob} onChange={e=>up(n=>{n.risks[i].prob=e.target.value;})} style={{fontSize:9,border:'none',background:'transparent',color:r.prob==='High'?C.danger:C.warning,fontWeight:600}}><option>High</option><option>Medium</option><option>Low</option></select></span>
          <span>I:<select value={r.impact} onChange={e=>up(n=>{n.risks[i].impact=e.target.value;})} style={{fontSize:9,border:'none',background:'transparent',color:r.impact==='Critical'||r.impact==='High'?C.danger:C.warning,fontWeight:600}}><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select></span>
          <span>Owner: <ECell value={r.owner} onChange={v=>up(n=>{n.risks[i].owner=v;})} style={{fontSize:10}}/></span>
        </div>
        <div style={{fontSize:10,color:C.slate,background:C.sand,padding:'4px 7px',borderRadius:3}}><ECell value={r.mitigation} onChange={v=>up(n=>{n.risks[i].mitigation=v;})} style={{fontSize:10}}/></div>
      </div>)}
    </Card>}
  </div>;
}

/* ═══ TEAM ═══ */
function Team({p,sel,setSel}){
  const m=sel?p.team.find(t=>t.id===sel):null;
  return<div style={{display:'flex',gap:14}}>
    <div style={{width:m?280:'100%',flexShrink:0,display:'flex',flexDirection:'column',gap:5}}>
      <div style={{fontSize:14,fontWeight:700,marginBottom:4}}>Team</div>
      {p.team.map(t=><div key={t.id} onClick={()=>setSel(t.id===sel?null:t.id)} style={{display:'flex',alignItems:'center',gap:9,padding:'9px 11px',borderRadius:6,background:t.id===sel?`${C.forest}06`:C.white,border:`1px solid ${t.id===sel?C.forest:C.sandDark}`,cursor:'pointer'}}>
        <div style={{width:30,height:30,borderRadius:'50%',background:t.color,display:'flex',alignItems:'center',justifyContent:'center',color:C.white,fontSize:10,fontWeight:600,flexShrink:0}}>{t.avatar}</div>
        <div style={{flex:1}}><div style={{fontSize:11,fontWeight:600}}>{t.name}</div><div style={{fontSize:9,color:C.muted}}>{t.role} — {t.shore}</div></div>
        {!m&&<div style={{display:'flex',gap:6,fontSize:10}}>
          {[['Todo',t.tasks.todo,C.slate],['Active',t.tasks.active,C.info],['Done',t.tasks.done,C.success],['Late',t.tasks.overdue,t.tasks.overdue?C.danger:C.muted]].map(([l,v,c])=><div key={l} style={{textAlign:'center'}}><div style={{fontWeight:700,color:c}}>{v}</div><div style={{fontSize:7,color:C.muted}}>{l}</div></div>)}
        </div>}
      </div>)}
    </div>
    {m&&<div style={{flex:1}}><Card>
      <div style={{display:'flex',gap:12,alignItems:'center',marginBottom:12}}>
        <div style={{width:44,height:44,borderRadius:'50%',background:m.color,display:'flex',alignItems:'center',justifyContent:'center',color:C.white,fontSize:16,fontWeight:700}}>{m.avatar}</div>
        <div><div style={{fontSize:15,fontWeight:700}}>{m.name}</div><div style={{fontSize:11,color:C.muted}}>{m.role} — {m.shore} — ${m.rate}/hr — {m.alloc}%</div></div>
      </div>
      <div style={{fontSize:9,fontWeight:700,color:C.muted,marginBottom:4,textTransform:'uppercase',letterSpacing:'.05em'}}>Skills</div>
      <div style={{display:'flex',gap:4,flexWrap:'wrap',marginBottom:12}}>{m.skills.map((s,i)=><Badge key={i} color={C.forest}>{s}</Badge>)}</div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:5,marginBottom:12}}>
        {[['Todo',m.tasks.todo,C.slate],['Active',m.tasks.active,C.info],['Done',m.tasks.done,C.success],['Overdue',m.tasks.overdue,m.tasks.overdue?C.danger:C.muted]].map(([l,v,c])=><div key={l} style={{padding:7,borderRadius:4,background:C.sand,textAlign:'center'}}><div style={{fontSize:16,fontWeight:700,color:c}}>{v}</div><div style={{fontSize:7,color:C.muted,fontWeight:600,textTransform:'uppercase'}}>{l}</div></div>)}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:5,marginBottom:12}}>
        <div style={{padding:7,borderRadius:4,background:C.sand,textAlign:'center'}}><div style={{fontSize:16,fontWeight:700,color:C.forest}}>{m.points.done}</div><div style={{fontSize:7,color:C.muted,fontWeight:600}}>PTS DONE</div></div>
        <div style={{padding:7,borderRadius:4,background:C.sand,textAlign:'center'}}><div style={{fontSize:16,fontWeight:700,color:C.info}}>{m.points.total}</div><div style={{fontSize:7,color:C.muted,fontWeight:600}}>PTS TOTAL</div></div>
      </div>
      <div style={{fontSize:9,fontWeight:700,color:C.muted,marginBottom:3,textTransform:'uppercase'}}>Hours Consumed</div>
      <div style={{display:'flex',justifyContent:'space-between',fontSize:10,marginBottom:3}}><span>{m.consumed} hrs</span><span>{m.totalHrs} total</span></div>
      <Bar value={m.consumed} max={m.totalHrs} color={m.consumed/m.totalHrs>.8?C.warning:C.emerald} h={5}/>
      <div style={{fontSize:9,fontWeight:700,color:C.muted,marginTop:10,marginBottom:3,textTransform:'uppercase'}}>Assigned Backlog</div>
      {p.backlog.filter(b=>b.assignee===m.name).map((b,i)=><div key={i} style={{display:'flex',justifyContent:'space-between',padding:'3px 0',borderBottom:`1px solid ${C.sandDark}`,fontSize:10}}><span>{b.id} — {b.title}</span><Badge color={{Done:C.success,'In Progress':C.info}[b.status]||C.muted}>{b.status}</Badge></div>)}
    </Card></div>}
  </div>;
}

/* ═══ REPORTS ═══ */
function Reports({p,tab,setTab}){
  const health=[{d:'Budget',s:8.0,c:C.success},{d:'Timeline',s:8.5,c:C.success},{d:'Scope',s:9.0,c:C.success},{d:'Quality',s:8.0,c:C.success},{d:'Risk',s:5.2,c:C.warning},{d:'Team',s:8.7,c:C.success},{d:'Client',s:8.4,c:C.success}];
  const avg=(health.reduce((s,h)=>s+h.s,0)/health.length).toFixed(1);
  return<div style={{display:'flex',flexDirection:'column',gap:12}}>
    <div style={{display:'flex',justifyContent:'space-between'}}><div style={{fontSize:14,fontWeight:700}}>Reports</div><Btn v="ghost" icon={I.dl}>Export All</Btn></div>
    <div style={{display:'flex',gap:2,background:C.sand,borderRadius:6,padding:2}}>{[['status','Status Report'],['health','Project Health'],['exec','Executive Summary']].map(([id,l])=><Pill key={id} active={tab===id} onClick={()=>setTab(id)}>{l}</Pill>)}</div>

    {tab==='status'&&<Card>
      <div style={{display:'flex',justifyContent:'space-between',marginBottom:10}}><div><div style={{fontSize:13,fontWeight:700}}>Weekly Status Report</div><div style={{fontSize:10,color:C.muted}}>Week 6 — {p.client}</div></div><div style={{display:'flex',gap:5}}><Btn v="ghost" s="sm" icon={I.dl}>PDF</Btn><Btn v="secondary" s="sm">Teams</Btn></div></div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:7,marginBottom:10}}>{[['Scope','Green'],['Schedule','Green'],['Budget','Yellow']].map(([d,s])=><div key={d} style={{padding:8,borderRadius:5,textAlign:'center',background:s==='Yellow'?`${C.warning}10`:`${C.success}10`}}>{I.dot(s==='Yellow'?C.warning:C.success)}<div style={{fontSize:11,fontWeight:700,marginTop:2,color:s==='Yellow'?C.warning:C.success}}>{d}</div></div>)}</div>
      <div style={{padding:'8px 10px',borderRadius:5,background:`${C.info}06`,border:`1px solid ${C.info}15`,fontSize:10,lineHeight:1.5,color:C.slate,marginBottom:10}}><strong style={{color:C.info}}>AI Recommendations:</strong> Sprint 1 velocity at 18/26 — consider carrying MHSP-003. Budget variance recoverable by adjusting BA allocation. EHR API rate limiting should be escalated to client IT.</div>
      {[{t:'Accomplishments',c:C.success,items:['Auth module deployed','Scheduling 70% complete','EHR API spike passed']},{t:'Risks',c:C.warning,items:['Budget 1.2% ahead','Billing CR: $85K impact pending']}].map((s,i)=><div key={i} style={{marginBottom:8}}><div style={{fontSize:10,fontWeight:700,marginBottom:3}}>{s.t}</div><div style={{borderLeft:`2px solid ${s.c}`,paddingLeft:8}}>{s.items.map((it,j)=><div key={j} style={{fontSize:10,color:C.slate,padding:'2px 0',display:'flex',gap:4}}>{I.dot(s.c)}{it}</div>)}</div></div>)}
    </Card>}

    {tab==='health'&&<div style={{display:'flex',flexDirection:'column',gap:10}}>
      <Card style={{textAlign:'center',padding:18}}><div style={{fontSize:9,fontWeight:700,color:C.muted,textTransform:'uppercase',letterSpacing:'.08em',marginBottom:3}}>Overall Health</div><div style={{fontSize:38,fontWeight:700,color:avg>7?C.success:C.warning,lineHeight:1}}>{avg}</div><div style={{maxWidth:220,margin:'8px auto 0'}}><Bar value={avg*10} color={avg>7?C.success:C.warning} h={5}/></div></Card>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:8}}>{health.map((h,i)=><Card key={i} style={{padding:10}}><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:5}}><span style={{fontSize:11,fontWeight:600}}>{h.d}</span><span style={{fontSize:16,fontWeight:700,color:h.c}}>{h.s}</span></div><Bar value={h.s*10} color={h.c}/></Card>)}</div>
    </div>}

    {tab==='exec'&&<Card><div style={{display:'flex',justifyContent:'space-between',marginBottom:10}}><div style={{fontSize:13,fontWeight:700}}>Executive Summary</div><Btn v="ghost" s="sm" icon={I.dl}>PDF</Btn></div>
      <div style={{fontSize:11,lineHeight:1.7,color:C.slate}}><p><strong>{p.name}</strong> — {p.client}. Overall <strong style={{color:C.success}}>Green</strong>. Sprint 1 at 69%. Auth delivered. Team 87% utilization. {p.risks.filter(r=>r.status==='Open').length} open risks. Budget +1.2% with mitigation. Pending: billing CR ($85K), Spanish language scope.</p></div>
    </Card>}
  </div>;
}

/* ═══ INTEGRATIONS ═══ */
function Integrations({p}){
  return<div style={{display:'flex',flexDirection:'column',gap:12}}>
    <div style={{fontSize:14,fontWeight:700}}>Integrations</div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:10}}>
      {p.integrations.map(int=><Card key={int.name} style={{padding:12}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:5}}><div style={{fontSize:12,fontWeight:700}}>{int.name}</div>{I.dot(int.status==='connected'?C.success:C.warning)}</div>
        <div style={{fontSize:10,color:C.muted,marginBottom:3}}>Sync: {int.sync}</div>
        <div style={{fontSize:10,color:C.slate,marginBottom:8}}>{int.desc}</div>
        <Btn v={int.status==='connected'?'ghost':'secondary'} s="sm">{int.status==='connected'?'Configure':'Connect'}</Btn>
      </Card>)}
    </div>
  </div>;
}
