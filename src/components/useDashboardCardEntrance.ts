import {useEffect,useRef} from 'react';
import {animateDashboardCards} from '../lib/dashboard-card-motion';
import '../m21-dashboard-cards.css';

// Only route activation or initial data availability starts the entrance.
// Value refresh, theme and saved preference changes are deliberately not dependencies.
export function useDashboardCardEntrance(active:boolean){
 const grid=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(active&&grid.current)return animateDashboardCards(grid.current);},[active]);
 return grid;
}
