export const events=['page_view','workspace_click'];
export const campaigns=['search-working-students-01','search-busy-students-01','direct'];
export function record(store,event,campaign,consent){
 if(consent!==true||!events.includes(event)||!campaigns.includes(campaign))return false;
 const key=campaign+':'+event;store[key]=(Number(store[key])||0)+1;return true;
}
export function report(store){return campaigns.map(c=>{const views=Number(store[c+':page_view'])||0,clicks=Number(store[c+':workspace_click'])||0;return {campaign:c,views,clicks,rate:views?clicks/views:null};});}
