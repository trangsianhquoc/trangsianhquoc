// Keep a reproducible, dated snapshot. Only read the anonymous contribution calendar.
// Store day counts, never repository names, private details or API credentials.
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

export function refresh(login) {
  if (!/^[a-z\d-]+$/i.test(login)) throw Error('Invalid login')
  const src = execFileSync('curl', ['-fsSL','--max-time','30','-H','Accept-Language: en',
    'https://github.com/users/'+login+'/contributions'], {encoding:'utf8',maxBuffer:4e6})
  const counts = new Map(Array.from(src.matchAll(/for="(contribution-day-[^"]+)"[^>]*>(No|[0-9,]+) contributions? on /g),
    ([,id,n])=>[id,n==='No'?0:Number(n.replaceAll(',',''))]))
  const days = Array.from(src.matchAll(/<td [^>]*data-date="([0-9-]+)"[^>]*id="(contribution-day-[^"]+)"/g),
    ([,day,id])=>[day,counts.get(id)]).sort(([a],[b])=>a.localeCompare(b))
  const total = Number(src.match(/id="js-contribution-activity-description"[^>]*>\s*([0-9,]+)/)?.[1].replaceAll(',',''))
  if(days.length<360 || days.some(([,n])=>!Number.isInteger(n)) || total!==days.reduce((s,[,n])=>s+n,0))
    throw Error('Unexpected calendar data. Kept existing snapshot.')
  writeFileSync('scripts/calendar.json', JSON.stringify({user:login,from:days[0][0],to:days.at(-1)[0],
    active:Object.fromEntries(days.filter(([,n])=>n))},null,2)+'\n')
}
