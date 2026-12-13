'use client'
import Link from 'next/link'
import { useState } from 'react'
import type { CaseKey } from '@/lib/play/cases'
import { saveReport } from './reports'

const notes = [
  '8 July only → move to Monday 9th. Same time.',
  'We always meet at the station with the blue clock.',
  'Blue clock = North Station. Red clock = South.',
  'Bring your awful harmonica, kiddo. I’ll sing. — Dad',
  'Kiddo, look for me under the blue clock as usual. — Dad',
  'Every Sunday, four sharp. Don’t forget!',
]
const names = ['Atlas','Bluebird','Comet','Dialtone','Echo','Fable','Guestbook']
type Props = {gameKey: CaseKey, gameTitle: string, exhibitTitle: string, exhibitId: string}
export function Game({gameKey, gameTitle, exhibitTitle, exhibitId}: Props) {
  const [selected,setSelected] = useState<number[]>([])
  const [links,setLinks] = useState([1,2,3,4,0,6,0])
  const [events,setEvents] = useState<string[]>([])
  const [answers,setAnswers] = useState<string[]>(['','',''])
  const [preview,setPreview] = useState(false)
  const [history,setHistory] = useState<Array<{selected:number[],links:number[],events:string[],answers:string[]}>>([])
  const snapshot = () => setHistory(h => [...h,{selected,links,events,answers}])
  const changeEvents = (value:string) => {snapshot();setEvents(e=>[...e,value]);setPreview(false)}
  const reset = () => {setSelected([]);setLinks([1,2,3,4,0,6,0]);setEvents([]);setAnswers(['','','']);setPreview(false);setHistory([])}
  const undo = () => {const last=history.at(-1);if(!last)return;setSelected(last.selected);setLinks(last.links);setEvents(last.events);setAnswers(last.answers);setHistory(history.slice(0,-1));setPreview(false)}
  const date=selected.includes(0), place=selected.includes(2)&&(selected.includes(1)||selected.includes(4)), voice=selected.includes(3)||selected.includes(4)
  const route:number[]=[];let current=0;while(!route.includes(current)&&route.length<8){route.push(current);current=links[current]}
  const cycle=route.length===7&&current===0
  const receipt=events.indexOf('Request receipt')>=0 && events.length-events.indexOf('Request receipt')>=2
  const fed=events.includes('Feed pet')
  const saved=events.includes('Copy browser save')
  const gesture=events.includes('Record gesture')
  const photo=events.includes('Photograph square')
  const bell=events.includes('Ring bell')
  const ferry=events.includes('Call ferry')
  const labels=['Play','Stop','Seek']
  const success = gameKey==='deskpal' ? date&&place&&voice :
    gameKey==='ringworld' ? cycle :
    gameKey==='pixelpets' ? fed&&receipt&&saved&&gesture :
    gameKey==='shardfall' ? bell&&ferry&&photo :
    gameKey==='tunetracker' ? labels.every(x=>events.includes('Map '+x)) :
    answers[0]==='contradicted'&&answers[1]==='supported'&&answers[2]==='unknown'
  const facts: Record<CaseKey,[string,string,string]> = {
    deskpal:['Monday, North Station','The invitation to sing was never imported','What did Dad sing?'],
    ringworld:['All seven neighbors form one path','The original path broke when hosts vanished','Who kept the guestbook?'],
    pixelpets:['A feeding receipt reached the archive','The plaza animation cannot run again','Did the pet remember its visitor?'],
    shardfall:['A photograph of the final dance','The world closed after six beats','Who watched from outside the square?'],
    tunetracker:['Play, Stop and Seek respond again','The original control map was lost','How did listeners use the old skin?'],
    shrine:['The counter reset in the cached copies','The missing guestbook cannot be restored','When did the owner last visit?'],
  }
  function finish(){saveReport({key:gameKey,title:exhibitTitle,fact:facts[gameKey][0],loss:facts[gameKey][1],question:facts[gameKey][2]});setPreview(true)}
  return <main className="mx-auto max-w-4xl px-4 py-10">
    <Link href={`/exhibit/${exhibitId}`} className="text-sm underline">← Return to exhibit</Link>
    <p className="mt-8 text-xs uppercase tracking-widest">Fictional reconstruction · {exhibitTitle}</p>
    <h1 className="font-serif text-5xl">{gameTitle}</h1>
    <div className="my-6 flex flex-wrap gap-2"><button onClick={undo} disabled={!history.length} className="border p-2 disabled:opacity-40">Undo</button><button onClick={reset} className="border p-2">Restart</button><details className="border p-2"><summary>Hint</summary><p className="max-w-md pt-2">{{
      deskpal:'One note corrects the date. Two notes together identify the station. One note can also carry Dad’s voice.',
      ringworld:'The seventh page returns to Atlas. Every page must appear before Atlas repeats.',
      pixelpets:'The receipt arrives two turns after requesting it. There are four turns.',
      shardfall:'Ring the bell, call the ferry, then make a photograph before the sixth beat.',
      tunetracker:'Map all three named controls. The separate window identifies Seek.',
      shrine:'The counter reset. A guestbook entry survives. The owner’s last visit is unknown.'
    }[gameKey]}</p></details></div>
    {gameKey==='deskpal' && <section><p className="border p-4">Imported appointment · Sunday 8 July · 16:00 · Station<br/>Import log · Repeating events copied. Exceptions skipped.</p><p className="my-4">Recover three of six sticky notes.</p><div className="grid gap-3 sm:grid-cols-2">{notes.map((note,i)=><label key={i} className="cursor-pointer border bg-yellow-100 p-4 text-stone-900"><input type="checkbox" checked={selected.includes(i)} disabled={selected.length===3&&!selected.includes(i)} onChange={()=>{snapshot();setSelected(selected.includes(i)?selected.filter(x=>x!==i):[...selected,i]);setPreview(false)}}/> Note {i+1}<span className="mt-2 block">{note}</span></label>)}</div><button disabled={selected.length!==3} onClick={()=>setPreview(true)} className="mt-4 border border-primary p-3 disabled:opacity-40">Preview recovery</button></section>}
    {gameKey==='ringworld' && <section><p>Repair the Next links. Previous buttons and guestbook entries indicate that each neighbor appeared once in a circle. The final page is fixed to Atlas.</p><div className="my-5 grid gap-2">{names.map((name,i)=><label className="border p-3" key={name}>{name} → {i===6?'Atlas':<select aria-label={`Next page from ${name}`} value={links[i]} onChange={e=>{snapshot();setLinks(links.map((x,j)=>j===i?Number(e.target.value):x));setPreview(false)}}>{names.map((option,j)=><option key={option} value={j}>{option}</option>)}</select>}</label>)}</div><p aria-live="polite">Test surfer · {route.map(i=>names[i]).join(' → ')} → {names[current]}. {cycle?'All seven reached.':'A page repeats before the full circle is complete.'}</p></section>}
    {gameKey==='pixelpets' && <section><p>Four turns before the plaza closes. A receipt arrives two turns after you request it. The happy animation can loop even when feeding has no receipt.</p><p className="my-4">Turn {events.length}/4 · Receipt {receipt?'arrived':'pending or missing'}</p><div className="flex flex-wrap gap-2">{['Feed pet','Request receipt','Copy browser save','Record gesture','Wait'].map(action=><button key={action} disabled={events.length>=4} onClick={()=>changeEvents(action)} className="border p-3 disabled:opacity-40">{action}</button>)}</div><p className="mt-4">Care {fed?'recorded':'uncertain'} · Identity {saved?'saved':'lost'} · Affection {gesture?'recorded':'uncertain'}</p></section>}
    {gameKey==='shardfall' && <section><p>Six beats remain. The bell gathers nearby dancers. The ferry brings the distant guild. A photograph preserves one square.</p><p className="my-4">Beat {events.length}/6 · Next beat preview · {bell?'dancers gather':'residents pass by'} · {ferry?'ferry arrives':'ferry offshore'}</p><div className="grid grid-cols-4 gap-1 bg-stone-800 p-3 text-center text-white">{Array.from({length:16},(_,i)=><div key={i} className="border border-stone-500 p-4">{i===5?'◇':i===10&&ferry?'♙':bell&&i%3===0?'♟':'·'}</div>)}</div><p className="text-sm">Text map · Bell square at row 2 column 2. Ferry arrives at row 3 column 3.</p><div className="mt-4 flex gap-2">{['Ring bell','Call ferry','Photograph square','Wait'].map(action=><button key={action} disabled={events.length>=6} onClick={()=>changeEvents(action)} className="border p-2">{action}</button>)}</div></section>}
    {gameKey==='tunetracker' && <section><p>The painted faceplate and clickable areas disagree. Test and remap the three controls. A second window identifies Seek.</p><p className="my-4 border p-3">Second window · Seek is the rightmost control.</p><div className="flex gap-2">{labels.map(label=><button key={label} onClick={()=>changeEvents('Test '+label)} className="border p-3">Test {label}</button>)}</div><p className="my-3">Event log · {events.slice(-3).join(' · ')||'No clicks yet'}</p><div className="flex gap-2">{labels.map(label=><button key={label} onClick={()=>changeEvents('Map '+label)} className="border p-3">Map {label}</button>)}</div><p className="mt-3">Recovered controls · {labels.filter(x=>events.includes('Map '+x)).join(', ')||'none'}</p></section>}
    {gameKey==='shrine' && <section><p>Three cached snapshots disagree. Classify each claim from the surviving evidence.</p><div className="my-4 border p-4">1999 cache · counter 814, guestbook entry signed Mira<br/>2001 cache · counter 12, guestbook unavailable<br/>2003 cache · counter 73, no owner timestamp</div>{['The highest counter proves the most visitors','A guestbook entry once existed','The owner visited in 2003'].map((claim,i)=><label key={claim} className="block border p-3">{claim}<select className="ml-2" value={answers[i]} onChange={e=>{snapshot();setAnswers(answers.map((a,j)=>i===j?e.target.value:a));setPreview(false)}}><option value="">Choose</option>{['supported','contradicted','unknown'].map(x=><option key={x}>{x}</option>)}</select></label>)}</section>}
    <div className="mt-8"><button onClick={finish} disabled={!success} className="border border-primary bg-primary px-5 py-3 text-primary-foreground disabled:opacity-40">File conservation report</button></div>
    {preview&&<aside role="status" aria-live="polite" className="mt-6 border-l-4 border-primary bg-card p-5"><h2 className="font-serif text-3xl">{success?'Conservation report':'Partial recovery'}</h2>{gameKey==='deskpal'&&!success?<p>{date?'Monday confirmed.':'The calendar exception is missing.'} {place?'North Station confirmed.':'The station remains unknown.'} {voice?'Dad’s voice survives.':'His personal message is missing.'}</p>:null}{success&&<><p>Preserved · {facts[gameKey][0]}</p><p>Lost · {facts[gameKey][1]}</p><p>Unresolved · {facts[gameKey][2]}</p><p className="mt-3 italic">The archive can prove the first fact. The rest is held in memory and absence.</p><Link href="/play" className="underline">Return to collection</Link></>}</aside>}
  </main>
}
