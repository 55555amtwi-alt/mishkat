export type ConnectivityState='quiet'|'offline'|'restored';
// Browser network signal only; never represents reachability of the Mishkat server.
export function watchConnectivity(update:(state:ConnectivityState)=>void,browser:Window=window,network:Pick<Navigator,'onLine'>=navigator){
 let previous:boolean|undefined, timer:number|undefined,live=true;
 const clear=()=>{if(timer!==undefined){browser.clearTimeout(timer);timer=undefined;}};
 const sync=()=>{if(!live)return;const online=network.onLine;if(online===previous)return;const was=previous;previous=online;clear();
  if(!online){update('offline');return;}
  if(was===false){update('restored');timer=browser.setTimeout(()=>{timer=undefined;if(live&&previous===true)update('quiet');},5000);}
  else update('quiet');
 };
 browser.addEventListener('online',sync);browser.addEventListener('offline',sync);browser.addEventListener('focus',sync);sync();
 return()=>{live=false;clear();browser.removeEventListener('online',sync);browser.removeEventListener('offline',sync);browser.removeEventListener('focus',sync);};
}
