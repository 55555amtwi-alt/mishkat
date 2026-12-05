import {useEffect,useRef,type ReactNode} from 'react';
import {animateMilestoneCards,freshMilestoneIds} from '../lib/milestone-card-motion';
import '../m81-milestone-cards.css';
export function MilestoneCards({ids,children}:{ids:readonly string[];children:ReactNode}){
 const root=useRef<HTMLDivElement>(null),previous=useRef<ReadonlySet<string>|null>(null);
 const signature=JSON.stringify([...ids].sort());
 useEffect(()=>{const ids=JSON.parse(signature) as string[],fresh=freshMilestoneIds(previous.current,ids);previous.current=new Set(ids);if(root.current&&fresh.length)return animateMilestoneCards(root.current,fresh);},[signature]);
 return <div ref={root} className="m81-cards" data-m81-list="">{children}</div>;
}
