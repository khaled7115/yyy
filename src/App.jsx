import {useState,useEffect,useRef} from 'react';
import {LEVELS,WORDS,GRAMMAR,PLACEMENT,TOPICS,PROMPTS,READING} from './data.js';
import {supabase} from './supabase.js';
const KEY='englishhub:v1';
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}};
const NAV=['Dashboard','Vocabulary','Grammar','Reading','Writing','Speaking','Tests','Planner','Group'];

function Quiz({items,onDone,label}){
 const [i,setI]=useState(0),[sel,setSel]=useState(null),[score,setScore]=useState(0),[t0]=useState(Date.now());
 if(i>=items.length){const s=Math.round(score/items.length*100);return <div className="card"><h3>{label} complete</h3><p className="big">{s}%</p><p>{score}/{items.length} correct · {Math.round((Date.now()-t0)/1000)}s</p><button onClick={()=>onDone(score,items.length)}>Save result</button></div>}
 const x=items[i];
 return <div className="card"><p className="muted">Question {i+1} of {items.length}</p><h3>{x.q}</h3>
 {x.o.map((o,k)=><button key={k} className={'opt '+(sel!==null?(k===x.a?'ok':k===sel?'bad':''):'')} disabled={sel!==null} onClick={()=>{setSel(k);if(k===x.a)setScore(s=>s+1)}}>{o}</button>)}
 {sel!==null&&<><p className="muted">{x.e||''}</p><button onClick={()=>{setI(i+1);setSel(null)}}>Next</button></>}</div>
}
function Vocab({st,upd}){
 const [i,setI]=useState(0),[f,setF]=useState(false);const w=WORDS[i%WORDS.length];const saved=(st.words||[]).includes(w.w);
 return <div><h2>Vocabulary</h2><div className="card flash" onClick={()=>setF(!f)}>{!f?<><h1>{w.w}</h1><p className="muted">{w.ipa}</p><p className="muted">Tap to reveal</p></>:<><p>{w.m}</p><p><i>{w.ex}</i></p><p className="muted">Synonym: {w.syn} · Antonym: {w.ant}</p></>}</div>
 <div className="row"><button onClick={()=>{setI(i+1);setF(false);upd({xp:5})}}>Next word (+5 XP)</button><button className="ghost" onClick={()=>upd({words:saved?st.words.filter(x=>x!==w.w):[...(st.words||[]),w.w]})}>{saved?'Remove from collection':'Save to my collection'}</button></div>
 <p className="muted">My collection: {(st.words||[]).join(', ')||'empty'}</p></div>
}
function Writing({upd}){const [p,setP]=useState(0),[t,setT]=useState('');const n=t.trim()?t.trim().split(/\s+/).length:0;
 return <div><h2>Writing</h2><div className="card"><h3>{PROMPTS[p]}</h3><textarea value={t} onChange={e=>setT(e.target.value)} rows={7}/><p className="muted">{n} words</p><div className="row"><button disabled={n<20} onClick={()=>{upd({xp:20,writing:n});setT('')}}>Submit (+20 XP)</button><button className="ghost" onClick={()=>setP((p+1)%PROMPTS.length)}>New prompt</button></div><p className="muted">AI feedback is not connected yet. Submissions are saved to your history only.</p></div></div>}
function Speaking({upd}){const [s,setS]=useState(0),[on,setOn]=useState(false),[url,setUrl]=useState(null),[tp,setTp]=useState(0),rec=useRef(),chunks=useRef([]);
 useEffect(()=>{if(!on)return;const id=setInterval(()=>setS(x=>x+1),1000);return()=>clearInterval(id)},[on]);
 const start=async()=>{try{const m=await navigator.mediaDevices.getUserMedia({audio:true});rec.current=new MediaRecorder(m);chunks.current=[];rec.current.ondataavailable=e=>chunks.current.push(e.data);rec.current.onstop=()=>{setUrl(URL.createObjectURL(new Blob(chunks.current)));m.getTracks().forEach(t=>t.stop())};rec.current.start();setS(0);setOn(true)}catch{alert('Microphone access is blocked. Allow it in your browser settings.')}};
 const stop=()=>{rec.current?.stop();setOn(false);upd({xp:15,speaking:s})};
 return <div><h2>Speaking</h2><div className="card"><h3>{TOPICS[tp]}</h3><p className="big">{String(Math.floor(s/60)).padStart(2,'0')}:{String(s%60).padStart(2,'0')}</p><div className="row">{!on?<button onClick={start}>Record</button>:<button onClick={stop}>Stop (+15 XP)</button>}<button className="ghost" onClick={()=>setTp((tp+1)%TOPICS.length)}>Random topic</button></div>{url&&<audio controls src={url}/>}</div></div>}
function Reading({upd}){const [a,setA]=useState(null);const q=READING.q;return <div><h2>Reading</h2><div className="card"><h3>{READING.title} <span className="tag">{READING.level}</span></h3><p>{READING.text}</p><h4>{q.q}</h4>{q.o.map((o,k)=><button key={k} disabled={a!==null} className={'opt '+(a!==null?(k===q.a?'ok':k===a?'bad':''):'')} onClick={()=>{setA(k);if(k===q.a)upd({xp:10})}}>{o}</button>)}</div></div>}
function Tests({st,upd}){const [m,setM]=useState(null);
 if(m)return <Quiz items={m==='Placement test'?PLACEMENT:GRAMMAR} label={m} onDone={(s,n)=>{upd({xp:s*10,tests:[...(st.tests||[]),{n:m,s,t:n,d:new Date().toLocaleDateString()}]});setM(null)}}/>;
 return <div><h2>Tests</h2><div className="row">{['Placement test','Grammar exam'].map(x=><button key={x} onClick={()=>setM(x)}>{x}</button>)}</div><h3>History</h3>{(st.tests||[]).slice().reverse().map((t,i)=><div className="card" key={i}>{t.n} · {t.s}/{t.t} · {t.d}</div>)}{!(st.tests||[]).length&&<p className="muted">No attempts yet. Start with the placement test.</p>}</div>}
function Planner({st,upd}){const [v,setV]=useState('');const tasks=st.tasks||[];
 return <div><h2>Study planner</h2><div className="row"><input value={v} onChange={e=>setV(e.target.value)} placeholder="Add a task for today"/><button onClick={()=>{if(v){upd({tasks:[...tasks,{t:v,d:false}]});setV('')}}}>Add</button></div>
 {tasks.map((k,i)=><label className="card task" key={i}><input type="checkbox" checked={k.d} onChange={()=>upd({tasks:tasks.map((x,j)=>j===i?{...x,d:!x.d}:x),xp:k.d?0:10})}/> <span className={k.d?'done':''}>{k.t}</span></label>)}</div>}
function Group({st}){return <div><h2>Group</h2><div className="card"><h3>Leaderboard</h3><p>1. You — {st.xp||0} XP</p><p className="muted">Invite two friends to see them here. Group features go live after Supabase is connected (see README).</p>{!supabase&&<p className="tag">Backend not configured</p>}</div></div>}
function Dash({st,go}){const lvl=st.level||'A1',xp=st.xp||0,tasks=st.tasks||[];const done=tasks.filter(t=>t.d).length;
 return <div><h1>Welcome back</h1><div className="grid"><div className="card"><p className="muted">CEFR level</p><p className="big">{lvl}</p></div><div className="card"><p className="muted">Total XP</p><p className="big">{xp}</p></div><div className="card"><p className="muted">Tasks done</p><p className="big">{done}/{tasks.length}</p></div><div className="card"><p className="muted">Tests taken</p><p className="big">{(st.tests||[]).length}</p></div></div>
 <h3>Roadmap to B2 and C1</h3><div className="road">{LEVELS.map(l=><div key={l} className={'node '+(l===lvl?'cur':LEVELS.indexOf(l)<LEVELS.indexOf(lvl)?'past':'')}>{l}</div>)}</div>
 <h3>Start here</h3><div className="row">{['Vocabulary','Grammar','Tests'].map(x=><button key={x} onClick={()=>go(x)}>{x}</button>)}</div></div>}
export default function App(){
 const [page,setPage]=useState('Dashboard'),[st,setSt]=useState(load),[open,setOpen]=useState(false);
 useEffect(()=>localStorage.setItem(KEY,JSON.stringify(st)),[st]);
 const upd=p=>setSt(s=>({...s,...p,xp:(s.xp||0)+(p.xp||0)}));
 const go=p=>{setPage(p);setOpen(false)};
 const P={Dashboard:<Dash st={st} go={go}/>,Vocabulary:<Vocab st={st} upd={upd}/>,Grammar:<><h2>Grammar</h2><Quiz items={GRAMMAR} label="Grammar quiz" onDone={(s)=>upd({xp:s*10})}/></>,Reading:<Reading upd={upd}/>,Writing:<Writing upd={upd}/>,Speaking:<Speaking upd={upd}/>,Tests:<Tests st={st} upd={upd}/>,Planner:<Planner st={st} upd={upd}/>,Group:<Group st={st}/>};
 return <div className="app"><button className="burger" onClick={()=>setOpen(!open)}>☰</button><nav className={open?'open':''}><div className="logo">EnglishHub</div>{NAV.map(n=><a key={n} className={n===page?'on':''} onClick={()=>go(n)}>{n}</a>)}</nav><main>{P[page]}</main></div>}
