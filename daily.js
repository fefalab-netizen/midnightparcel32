// One challenge a day, worked out from the date, so everybody gets the same one with no server.
export const DAILY={level:8,pay:40};
export const today=(d=new Date())=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
export const dayLabel=n=>`${MONTHS[Math.floor(n/100)%100-1]||''} ${n%100}`;
export const shareText=r=>`Midnight Parcel · ${dayLabel(r.day)}\n${r.score} points · ${r.correct} parcels · ${r.clean} clean · best streak ×${r.bestStreak}`;
