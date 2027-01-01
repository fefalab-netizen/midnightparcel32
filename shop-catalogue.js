// Everything the shop can become. Pure data, shared by the rules, the menus and the room.
// group: tools change how a shift plays, decor lifts the star rating, works are big and need stars first.
export const CATALOGUE={
 upgrade:{name:'Quick-test kit',price:80,group:'tools',note:'Tests take 3 seconds instead of 6.',done:'Quick-test kit installed: tests now take 3 seconds.'},
 mat:{name:'Padded mat',price:160,group:'tools',note:'Fragile parcels forgive more.',done:'Padded mat laid: fragile parcels forgive a third more.'},
 charm:{name:'Lavender sachet',price:200,group:'tools',note:'Every parcel starts with a fourth candle.',done:'Lavender sachet hung over the desk: every parcel has one more point of calm.'},
 treats:{name:'Treat jar',price:220,group:'tools',note:'Your companion helps once more each shift.',done:'Treat jar filled: your companion can help once more each shift.'},
 tea:{name:'Tea kettle',price:240,group:'tools',note:'Once a shift, the clock waits 20 seconds.',done:'The kettle is on your desk. Touch it once a shift and the clock waits 20 seconds.'},
 lens:{name:'Wide lantern lens',price:260,group:'tools',note:'The UV lantern lights a wider patch.',done:'New lens fitted: the lantern lights a wider patch.'},
 straps:{name:'Iron straps',price:300,group:'tools',note:'Mimics and bosses are slower to open.',done:'Iron straps ready: mimics and bosses are slower to open.'},
 press:{name:'Golden stamp',price:420,group:'tools',note:'2 more coins for every clean parcel.',done:'The golden stamp is yours: 2 more coins for every clean parcel.'},
 rug:{name:'Star rug',price:90,group:'decor',note:'For cold floors and late visitors.'},
 posters:{name:'Night posters',price:110,group:'decor',note:'Two prints for the walls.'},
 garden:{name:'Moon garden',price:120,group:'decor',note:'Crystals for the sanctuary.',done:'Your sanctuary has a little moon garden.'},
 globe:{name:'Snow globe',price:140,group:'decor',note:'A quiet little thing for your desk.',done:'A snow globe now sits on your desk.'},
 lights:{name:'String lights',price:160,group:'decor',note:'A warm glow for the shelves.',done:'String lights hung along the shop shelves.'},
 cat:{name:'Lucky cat',price:180,group:'decor',note:'It waves at every customer.'},
 neon:{name:'Neon moon',price:260,group:'decor',note:'Open all night.'},
 gramophone:{name:'Gramophone',price:320,group:'decor',note:'Softer, fuller music in the shop.'},
 clock:{name:'Grandfather clock',price:500,group:'works',stars:1,note:'Shifts last 30 seconds longer.'},
 stove:{name:'Iron stove',price:650,group:'works',stars:2,note:'Once a shift, a last candle refuses to go out.'},
 bench:{name:'Waiting bench',price:800,group:'works',stars:3,note:'6 coins when a whole delivery is clean.'}
};
export const SHOP_KEYS=Object.keys(CATALOGUE),MAX_STARS=5,ITEMS_PER_STAR=3,BENCH_TIP=6,TEA_SECONDS=20;
export const PRICES=Object.fromEntries(SHOP_KEYS.map(k=>[k,CATALOGUE[k].price]));
export const ownedCount=save=>SHOP_KEYS.filter(k=>save[k]).length;
// One star for every three things the shop owns. Each star is a 1-coin tip on a clean parcel.
export const starsFor=save=>Math.min(MAX_STARS,Math.floor(ownedCount(save)/ITEMS_PER_STAR));
// What a companion does at the desk.
export const SKILLS={
 imp:{verb:'sniff',title:'Sniff',note:'Says if something is wrong. From level 3, says what.'},
 otty:{verb:'relight',title:'Relight',note:'Relights one candle with a warm breath.'},
 mawhound:{verb:'howl',title:'Howl',note:'Scares every harmless lookalike off the parcel.'}
};
