export const INCLUDED_WIDGETS=[['likes','Meta de likes'],['chat','Chat en vivo'],['ranking','Ranking'],['alerts','Alertas de regalos'],['spin','Spin'],['plinko','Plinko'],['slots777','777'],['countdown','Temporizador']];
export function customWidgetOptions(widgets){return widgets.filter(item=>!item.archived).map(item=>({value:'custom:'+item.id,label:item.name}));}
