export const OTTY_REWARDS=[
 {level:2,key:'bubbles',title:'Bubble play',description:'Guide floating bubbles for Otty to chase and pop.',icon:'○'},
 {level:3,key:'boxing',title:'Boxing targets',description:'Hold out a padded target for his front paws.',icon:'✧'},
 {level:4,key:'painting',title:'Ink-trail painting',description:'Guide Otty across a canvas and keep his picture.',icon:'〰'},
 {level:5,key:'glow',title:'Moonlit ink',description:'A silver forehead marking and a richer orbit of ink.',icon:'☾'}
];
export const IMP_REWARDS=[
 {level:2,key:'tower',title:'Tower trouble',description:'Stack four boxes together. The Imp finishes the job.',icon:'▣'},
 {level:3,key:'spar',title:'Sparring pad',description:'Hold up a pad for some very small, very proud punches.',icon:'✧'},
 {level:4,key:'seek',title:'Hide and giggle',description:'It hides in a crate. Listen, look, and ring the bell over it.',icon:'◫'},
 {level:5,key:'glow',title:'Paper stars',description:'Seven little stars follow the Imp around the meadow.',icon:'✦'}
];
export const MAWHOUND_REWARDS=[
 {level:2,key:'tug',title:'Tug of war',description:'A knotted rope, a low stance and a good hard pull.',icon:'∞'},
 {level:3,key:'howl',title:'Howl lesson',description:'Lift the little moon and hear what the hills say back.',icon:'☾'},
 {level:4,key:'nose',title:'Nose work',description:'Hide a biscuit under a crate. The nose will find it.',icon:'◉'},
 {level:5,key:'glow',title:'Moon court',description:'Seven small lights circle the Mawhound while it rests.',icon:'✦'}
];
export const REWARDS={otty:OTTY_REWARDS,imp:IMP_REWARDS,mawhound:MAWHOUND_REWARDS};
export function petMood(p){const n=p.needs;if(n[0]<35)return 'Ready for a little snack';if(n[2]<35)return 'Feeling sleepy';if(n[3]<45)return 'In the mood to play';if(n[4]>=75)return 'Comfortable and feeling loved';return 'Content to spend time with you';}
export function nextReward(p){const level=Math.max(1,Math.floor(p.sigilFragments/5));if(p.sigilFragments<5)return {level:1,title:'Awakening',description:'Bring your companion home. All basic care and simple play are free.',icon:'✦'};return (REWARDS[p.id]||[]).find(r=>r.level>level)||null;}
export function careProgress(p){return p.careShift===0?'Food, affection and play make a varied visit.': 'Varied visits: '+p.careVisits+'/3 toward a bonus fragment.';}
export function preferences(p){const result=[];if(p.careKnown&1)result.push('Enjoys hand-fed treats');if(p.careKnown&16)result.push('Likes gentle scratches');if(p.careKnown&8)result.push(p.id==='otty'?'Enjoys games and water play':'Enjoys a game together');return result.length?result.join(' · '):'Spend time together to discover what they enjoy.';}
