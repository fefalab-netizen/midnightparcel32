// M.'s story. Letters turn up in the back room after certain shifts; customers let things slip.
export const LETTERS=[
 {from:2,title:'For the second night',text:'You stayed. Most do not. Three things nobody will tell you: the kettle is older than the building, the door only opens from outside after midnight, and the parcels can hear you. Be polite. I always was, and it bought me nine years.'},
 {from:3,title:'About the small one',text:'A child comes sometimes, with a hat too big for the night. Never charge full price. They pay in buttons, and the buttons are always warm. I asked their name once. They said they were still waiting for it to arrive.'},
 {from:4,title:'The lantern',text:'I bought the violet lantern from the hooded one. It shows what somebody wanted hidden. The first night I lit it, there was writing on the inside of our own front door. It said NOT YET.'},
 {from:6,title:'What boxes want',text:'You met the one with boxes inside boxes. I used to think it wanted to get out. I think now it wanted somebody to reach the last box and find it was worth the trouble. Most people stop at the first.'},
 {from:7,title:'The back room',text:'The bottle and the meadow were here before me. Whatever you carry in from the desk, leave it at the edge of the grass. The little ones you bring home do not care what sort of night it was. Sit down. That part is also the job.'},
 {from:9,title:'A parcel with my handwriting',text:'Something came tonight that I do not remember sending. The string was tied the way I tie string. I put it on the high shelf. In the morning it was on the low one.'},
 {from:11,title:'The singing',text:'So you have heard them. They were a choir, once, a real one. They sing for whoever is missing. I had never noticed that there was a part with nobody on it, until the night I caught myself humming along.'},
 {from:12,title:'It has learned the door',text:'The parcel on the shelf has started to look like the others. Same paper, same corners. I only know it because it breathes. I have not told the customers. I think the collector knows. The collector always knows.'},
 {from:14,title:'What it is',text:'I worked it out. It is not a monster. It is a thing that was wrapped and tied and never sent. It copies the others because it wants so badly to be one of them. Nobody ever put it in the post. I think that was my fault.'},
 {from:16,title:'What I am going to do',text:'You beat it, or it let you. It will not stay folded for long, because it is not empty. Something has to be inside a parcel, or it goes looking. I have swept the floor and watered the plant. Look after the kettle.'},
 {from:18,title:'To whoever is next',text:'I am writing this very small, because there is not much room in here. It is quite warm. I can hear you working. You are good at it, you turn them gently. On a night that ends in rain I will knock. Three times, so you know that it is me.'},
 {from:19,title:'Tomorrow',text:'It is nearly my turn on your desk. When you reach the last box there will be nothing to cure. You will only have to decide. Stamp me, and I go on to wherever it was I should have been sent. Ring the bell, and I come home. Either one is kind. Thank you for the company. — Mara'}
];
export const ENDINGS={
 sent:{title:'Arrived',text:'It is a harbor town. There is a post office here with a window that gets the sun, and nobody in it has ever heard of midnight. I slept for a whole day. Somebody asked me my name and I simply told them. The shop is yours now. It was yours already. Write, if you like. I will know the string. — Mara',note:'You stamped the last parcel, and it was light, and then it was gone.'},
 home:{title:'Home',text:'You rang, and I had forgotten how loud that bell is. I have slept in the chair, I hope you do not mind. I will not take the desk back, you are better at it than I was. But I make good tea, and I know where the draft comes in. We might do the long nights together. — Mara',note:'You rang the bell, and somebody inside laughed out loud.'}
};
export const openLetters=save=>[...LETTERS.filter(l=>save.shift>l.from),...(save.ending?[ENDINGS[save.ending]]:[])];
// Things customers say once each, in order, as the nights go by.
export const ASIDES=[
 ['regular',2,'“You’re new. What happened to Mara?”'],['small',4,'“Mara lets me pick a sticker.”'],['regular',5,'“She used to hum. You don’t hum.”'],['hurried',5,'“Nine years she was never late. Then, poof!”'],
 ['small',6,'“I drew you. You’ve got three arms.”'],['collector',7,'“Your predecessor kept something back from me.”'],['regular',8,'“Is that her kettle? Good. Good.”'],['hooded',9,'“…she bought a light from me… she should not have looked…”'],
 ['hurried',10,'“I saw her light on. At noon! Explain that!”'],['collector',11,'“There was a parcel that breathed. Ask about the high shelf.”'],['small',12,'“There’s somebody in the box. She says hello.”'],['regular',13,'“My wife heard singing. Funny time for it.”'],
 ['hooded',14,'“…nobody sent it… so it learned to wait…”'],['collector',15,'“I offered to buy it. Mara said it was not hers to sell.”'],['small',16,'“She says it’s warm in there. And dark. And you’re nice.”'],['hurried',17,'“Three knocks! I heard three knocks and no one there!”'],
 ['hooded',18,'“…stamp… or bell… both are kind…”'],['regular',19,'“Whatever you decide, thank you for staying.”'],['small',21,'“My name came! It came in the post!”'],['collector',22,'“You did well. I rarely say it. I shall not repeat it.”'],['regular',23,'“Evening. You hum now, did you know?”']
];
export function asideFor(kind,shift,said){const i=ASIDES.findIndex(([k,from],n)=>k===kind&&shift>=from&&!said.includes(n));return i;}
export const THANKS={regular:['“Much obliged.”','“Neat work.”'],hurried:['“Finally! I mean, thanks!”','“Go, go, go!”'],collector:['“Acceptable.”','“Hm. Steady hands.”'],hooded:['“…they are quiet now…”','“…good…”'],small:['“Yay!”','“You did it!”']};
export const SHOCK={regular:'“Good grief!”',hurried:'“I have to go!”',collector:'“My parcel!”',hooded:'“…oh…”',small:'“Eek!”'};
