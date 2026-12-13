'use client'
import { useEffect,useState } from 'react'
import { clearReports,readReports,type Report } from './reports'
export function Drawer(){
  const [reports,setReports]=useState<Report[]>([])
  const [chosen,setChosen]=useState<string[]>([])
  useEffect(()=>setReports(readReports()),[])
  const chosenReports=reports.filter(x=>chosen.includes(x.key))
  return <section className="mt-12 border-t border-border pt-8"><h2 className="font-serif text-3xl">Conservation drawer</h2>
    <p className="mt-2">{reports.length<2?'File two cases to open the drawer.':`${reports.length} of six cases filed.`}</p>
    {reports.length>=2&&<div className="mt-5 space-y-3">{reports.map(r=><label key={r.key} className="block border p-4"><input type="checkbox" checked={chosen.includes(r.key)} disabled={chosen.length===3&&!chosen.includes(r.key)} onChange={()=>setChosen(chosen.includes(r.key)?chosen.filter(x=>x!==r.key):[...chosen,r.key])}/> <strong>{r.title}</strong><span className="block">Preserved · {r.fact}</span><span className="block">Lost · {r.loss}</span><span className="block">Unknown · {r.question}</span></label>)}</div>}
    {reports.length===6&&chosenReports.length===3&&<article className="mt-6 border border-primary p-5"><h3 className="font-serif text-2xl">Exhibition label</h3><p>Software survives as evidence, action and memory. These three cases preserve {chosenReports.map(x=>x.fact.toLowerCase()).join(', ')}. They leave open {chosenReports.map(x=>x.question.toLowerCase()).join(' ')}</p><button onClick={()=>window.print()} className="mt-4 border p-2 print:hidden">Print label</button></article>}
    {reports.length>0&&<button onClick={()=>{clearReports();setReports([]);setChosen([])}} className="mt-5 text-sm underline">Clear local reports</button>}
  </section>
}
