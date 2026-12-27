import {useSyncExternalStore} from 'react';
import type {CelebrationOption,CelebrationTradition} from './catalogue';

/** Session-only discovery preference. Never identifies or stores a person's religion. */
let activeTradition='';
const listeners=new Set<()=>void>();
const subscribe=(listener:()=>void)=>{listeners.add(listener);return ()=>{listeners.delete(listener);};};
export function useCelebrationTradition(){return useSyncExternalStore(subscribe,()=>activeTradition,()=>'');}
export function setCelebrationTradition(value:string){activeTradition=value;listeners.forEach(listener=>listener());}
export function catalogueTraditions(items:CelebrationOption[]):CelebrationTradition[]{
 const choices=new Map<string,CelebrationTradition>();
 for(const item of items)for(const tradition of item.traditions||[])choices.set(tradition.id,tradition);
 return Array.from(choices.values()).sort((a,b)=>a.name.localeCompare(b.name));
}
export function filterCelebrations(items:CelebrationOption[],tradition:string){
 return tradition?items.filter(item=>item.traditions!==undefined&&(item.traditions.length===0||item.traditions.some(t=>t.id===tradition))):items;
}

/** Parse the server group path once; root and subgroup order follows API ordering. */
export function groupCelebrations(items:CelebrationOption[]){
 const roots=new Map<string,{title:string;items:CelebrationOption[];children:Map<string,CelebrationOption[]>}>();
 for(const item of items){
  const [root,...parts]=item.group.split('/').map(part=>part.trim()).filter(Boolean);
  if(!root)continue;
  const title=root.toLowerCase()==='religious'?'Religious & Spiritual':root;
  const group=roots.get(root)||{title,items:[],children:new Map<string,CelebrationOption[]>()};
  if(parts.length){const child=parts.join(' / ');const entries=group.children.get(child)||[];entries.push(item);group.children.set(child,entries);}else group.items.push(item);
  roots.set(root,group);
 }
 return Array.from(roots.values(),group=>({title:group.title,items:group.items,children:Array.from(group.children,([title,items])=>({title,items}))}));
}

export const celebrationRoot=(item:CelebrationOption)=>item.group.split('/')[0].trim();
/** A narrower group/tradition must discard incompatible draft IDs, never implicitly add an event. */
export function matchingCelebrations(items:CelebrationOption[],group:string,tradition:string){
 return filterCelebrations(items,tradition).filter(item=>!group||celebrationRoot(item)===group);
}
export function retainMatchingDrafts<T extends {id:string}>(drafts:T[],items:CelebrationOption[],group:string,tradition:string):T[]{
 const allowed=new Set(matchingCelebrations(items,group,tradition).map(item=>item.id));
 return drafts.filter(draft=>allowed.has(draft.id));
}
