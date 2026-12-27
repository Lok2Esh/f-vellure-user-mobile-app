/** Pure, conservative parsing for the explicit starter template. Generic chat is not constrained to it. */
export type StarterDraft = {eventType:string;city:string;guestCount:number;totalBudget:number;date:string;venueStatus?:'needed'|'booked'|'not-applicable'};
const positiveInteger=(input:string)=>/^\d[\d,]*$/.test(input.trim())&&Number.isSafeInteger(Number(input.replace(/,/g,'')))?Number(input.replace(/,/g,'')):0;
export function starterBudget(input:string):number {
 const m=/^\s*₹?\s*(\d[\d,]*(?:\.\d{1,2})?)\s*(lakhs?|lacs?|crores?|k)?\s*$/i.exec(input);
 if(!m)return 0;
 const unit=(m[2]||'').toLowerCase();const scale=/^la/.test(unit)?100000:/^crore/.test(unit)?10000000:unit==='k'?1000:1;
 const value=Number(m[1].replace(/,/g,''))*scale;return Number.isSafeInteger(value)&&value>0?value:0;
}
function eventDate(raw:string):string {
 const m=/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(raw.trim());
 const iso=m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):raw.trim();
 if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))return '';
 const date=new Date(iso+'T12:00:00Z');
 return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===iso?iso:'';
}
export function parseStarterDraft(prompt:string,initialName:string):StarterDraft|undefined {
 const m=/^Plan a (.+?) in (.+?) for (.+?) guests on (.+?)\.\s*Budget:\s*(.+?)\.\s+(.+?)\.?\s*$/i.exec(prompt.trim());
 if(!m||m[1].trim().toLowerCase()!==initialName.trim().toLowerCase())return undefined;
 const venue=m[6].replace(/[.!?]+$/,'').trim().toLowerCase();
 const venueStatus=venue==='need a venue'?'needed':venue==='venue already booked'?'booked':venue==='no venue needed'?'not-applicable':undefined;
 return {eventType:m[1].trim(),city:m[2].startsWith('[')?'':m[2].trim(),guestCount:positiveInteger(m[3]),date:eventDate(m[4]),totalBudget:starterBudget(m[5]),venueStatus};
}
