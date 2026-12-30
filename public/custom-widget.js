import {renderWidget} from './widget-view.js';
const widgetId=new URLSearchParams(location.search).get('id'),message=document.getElementById('message');
window.streamnestSubscribe(state=>renderWidget(message,state.customWidgets?.find(w=>w.id===widgetId),state));
