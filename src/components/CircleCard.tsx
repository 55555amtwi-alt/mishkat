import {UiIcon} from './Ui';
import '../m45-circle-management.css';
export function CircleCardHeader({name,teacher}:{name:string;teacher:string}){
 return <div className="m45-card-header"><span className="m45-symbol" aria-hidden="true"><UiIcon name="book"/></span><div><b>{name}</b><small>شيخ الحلقة: {teacher}</small></div></div>;
}
export function CirclePending({label}:{label:string}){
 return <span className="m45-pending"><span className="ui-spinner" aria-hidden="true"/>{label}</span>;
}
