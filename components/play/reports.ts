export type Report = {key:string,title:string,fact:string,loss:string,question:string}
const storageKey='mds-conservation-v1'
let memory:Report[]=[]
export function readReports():Report[] {
  try {
    const value=JSON.parse(localStorage.getItem(storageKey)||'[]')
    if (!Array.isArray(value)) return memory
    return value.filter((x):x is Report=>x&&typeof x.key==='string'&&typeof x.title==='string'&&typeof x.fact==='string'&&typeof x.loss==='string'&&typeof x.question==='string').slice(0,6)
  } catch {return memory}
}
export function saveReport(report:Report) {
  memory=[...readReports().filter(x=>x.key!==report.key),report]
  try {localStorage.setItem(storageKey,JSON.stringify(memory))} catch {}
}
export function clearReports() {
  memory=[]
  try {localStorage.removeItem(storageKey)} catch {}
}
