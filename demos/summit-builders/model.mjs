export function budget({area,rate,contingency}) {
 for(const [value,min,max] of [[area,50,10000],[rate,1,2000],[contingency,0,50]])if(!Number.isInteger(value)||value<min||value>max)throw new RangeError('Invalid budget assumptions');
 const base=area*rate, reserve=Math.round(base*contingency/100),total=base+reserve;
 return {base,reserve,total,low:Math.round(total*.9),high:Math.round(total*1.1)};
}
export function brief({timeline,details}){
 if(!['Exploring options','Within 3 months','3–6 months','6+ months'].includes(timeline)||typeof details!=='string'||!details.trim()||details.length>2000)throw new Error('Enter valid project details.');
 return 'SUMMIT BUILDERS — PORTFOLIO DEMO\nConsultation draft (not sent)\nTimeline: '+timeline+'\n\n'+details.trim()+'\n';
}
