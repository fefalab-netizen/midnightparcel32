import {SHAPES,STYLES} from './parcel-layout.js?v=0.37.0';
// The custodian's book. Everything worth meeting, page by page. Pure data and rules.
export const PAGE_PAY=60;
export const PAGES=[
 {key:'customers',title:'Night Customers',entries:[['regular','The regular','Never in a hurry.'],['hurried','The hurried one','Always late for a train.'],['collector','The collector','Hears every scratch.'],['hooded','The hooded one','Two voices, one coat.'],['small','The small one','Pays in warm buttons.']]},
 {key:'marks',title:'Real Marks',entries:[['curse','Curse','One unbroken spiral.'],['monster','Monster','Exactly three tears.'],['demon','Demon','An eye with a pupil.'],['chibi','Sigil fragment','A paw with four toes.']]},
 {key:'shapes',title:'Shapes',entries:SHAPES.map(s=>[s.name,s.name,''])},
 {key:'wraps',title:'Wrappings',entries:Object.entries(STYLES).map(([k,s])=>[k,s.name,''])},
 {key:'nights',title:'Special Nights',entries:[['moon','Full moon','Monsters are restless.'],['blackout','Blackout','Keep the lantern close.'],['rush','Holiday rush','Three parcels every time.']]},
 {key:'bosses',title:'Things That Came Last',entries:[['nesting','The Nesting Box','Each one angrier.'],['choir','The Choir','Follow the sweet voice.'],['unsent','The Thing That Wasn’t Sent','It is still breathing.']]},
 {key:'deeds',title:'Deeds',entries:[['first','Learned the ropes','Finish the first night.'],['spotless','Spotless','8 parcels, not one mistake.'],['streak','On a roll','A clean streak of 10.'],['artist','Steady hands','3 perfect treatments in a night.'],['ink','Night eyes','4 hidden marks in a night.'],['nightmare','Wide awake','A good nightmare shift.'],['endless','Until dawn','25 parcels in one endless night.'],['daily','Tonight’s best','1000 points in a challenge.'],['shop','Five stars','Own the whole shop.'],['friend','Best friends','A companion at level 5.'],['gloves','Well dressed','Own every pair of gloves.'],['mara','Kindly done','Settle the last parcel.']]}
];
const ids=Object.fromEntries(PAGES.map(p=>[p.key,new Set(p.entries.map(e=>e[0]))]));
export const freshBook=()=>({seen:Object.fromEntries(PAGES.map(p=>[p.key,[]])),paid:[]});
export function validBook(raw){const book=freshBook();for(const p of PAGES){const list=raw?.seen?.[p.key];if(Array.isArray(list))book.seen[p.key]=[...new Set(list.filter(id=>ids[p.key].has(id)))];}if(Array.isArray(raw?.paid))book.paid=[...new Set(raw.paid.filter(k=>ids[k]))];return book;}
// Returns true the first time something is met.
export function meet(book,page,id){if(!ids[page]?.has(id)||book.seen[page].includes(id))return false;book.seen[page].push(id);return true;}
export const pageDone=(book,key)=>book.seen[key].length===ids[key].size;
export const bookCount=book=>PAGES.reduce((n,p)=>n+book.seen[p.key].length,0);
export const BOOK_TOTAL=PAGES.reduce((n,p)=>n+p.entries.length,0);
// Full pages that have not been rewarded yet.
export function settle(book){const fresh=PAGES.filter(p=>pageDone(book,p.key)&&!book.paid.includes(p.key));book.paid.push(...fresh.map(p=>p.key));return fresh;}
