
const ASSETS={"north":["./assets/images/j-walk-01.png","./assets/images/j-walk-02.png","./assets/images/j-walk-03.png","./assets/images/j-walk-04.png"],"east":["./assets/images/j-walk-05.png","./assets/images/j-walk-06.png","./assets/images/j-walk-07.png","./assets/images/j-walk-08.png"],"west":["./assets/images/j-walk-09.png","./assets/images/j-walk-10.png","./assets/images/j-walk-11.png","./assets/images/j-walk-12.png"],"south":["./assets/images/j-walk-13.png","./assets/images/j-walk-14.png","./assets/images/j-walk-13.png","./assets/images/j-walk-15.png"]},BG="./assets/images/mirror-hall.png";const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');let bg=new Image();bg.src=BG;const sprites={};for(let d in ASSETS){sprites[d]=ASSETS[d].map(src=>{let im=new Image();im.src=src;return im})}
let riseSprites=[], riseReady=false;
const cleanRiseSources=["./assets/images/j-rise-01.png", "./assets/images/j-rise-02.png", "./assets/images/j-rise-03.png", "./assets/images/j-rise-04.png", "./assets/images/j-rise-05.png", "./assets/images/j-rise-06.png"];
Promise.all(cleanRiseSources.map(src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src;}))).then(frames=>{riseSprites=frames;riseReady=true;introStart=performance.now();});
const STORY_ASSETS={"C":["./assets/images/story-sprite-01.png","./assets/images/story-sprite-02.png","./assets/images/story-sprite-03.png","./assets/images/story-sprite-04.png","./assets/images/story-sprite-05.png","./assets/images/story-sprite-06.png"],"V":["./assets/images/story-sprite-07.png","./assets/images/story-sprite-08.png","./assets/images/story-sprite-09.png","./assets/images/story-sprite-10.png","./assets/images/story-sprite-11.png","./assets/images/story-sprite-12.png"],"fx":["./assets/images/story-sprite-13.png","./assets/images/story-sprite-14.png","./assets/images/story-sprite-15.png","./assets/images/story-sprite-16.png","./assets/images/story-sprite-17.png","./assets/images/story-sprite-18.png"],"bubble":"./assets/images/story-sprite-19.png"};
const MAP_SCALE=1.2,W=1024*MAP_SCALE,H=1536*MAP_SCALE,player={x:512*MAP_SCALE,y:1365*MAP_SCALE,dir:'south',target:null,walking:false,phase:0};let editing=false,mode='collision',draft=[],zones=[];let zoom=0.60,camX=0,camY=0;let normalZoom=0.60;let introStart=performance.now();let introDone=false;const introTotal=11200;function resize(){canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;normalZoom=1.4375*Math.max(canvas.width/1024*1.4,canvas.height/1536*0.95);if(introDone)zoom=normalZoom}addEventListener('resize',resize);resize();try{zones=JSON.parse(localStorage.getItem('room_zones_v9')||'[]')}catch(e){};
// The walkable region is a first-pass floor outline; adjust with the editor.
const floorBase=[[320,1470],[320,1210],[370,1150],[370,650],[350,630],[300,590],[200,560],[95,495],[25,405],[25,240],[95,175],[200,130],[400,155],[620,155],[820,130],[930,175],[999,240],[999,405],[930,495],[820,560],[720,590],[670,630],[650,650],[650,1150],[704,1210],[704,1470]];
const floor=floorBase.map(([x,y])=>[x*MAP_SCALE,y*MAP_SCALE]);
function inside(p,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if(((a[1]>p.y)!==(b[1]>p.y))&&(p.x<(b[0]-a[0])*(p.y-a[1])/(b[1]-a[1])+a[0]))c=!c}return c}
function allowed(x,y){return inside({x,y},floor)&&!zones.some(z=>z.type==='collision'&&inside({x,y},z.points))}
function coords(ev){let r=canvas.getBoundingClientRect();return{x:Math.max(0,Math.min(W,camX+(ev.clientX-r.left)*canvas.width/r.width/zoom)),y:Math.max(0,Math.min(H,camY+(ev.clientY-r.top)*canvas.height/r.height/zoom))}}
canvas.addEventListener('pointerdown',e=>{if(dialog){advanceDialog();return}if(sceneBusy||parisActive||bistroActive||eiffelActive||apartmentActive||sceneState==='porto'||sceneState==='pisa'||sceneState==='catsHome'||sceneState==='florence')return;let p=coords(e);if(editing){draft.push([Math.round(p.x),Math.round(p.y)])}else if(introDone&&allowed(p.x,p.y)){player.target=p;player.walking=true}});
const save=()=>{try{localStorage.setItem('room_zones_v9',JSON.stringify(zones))}catch(e){}};
document.getElementById('edit').onclick=()=>{if(!introDone||sceneBusy||dialog)return;editing=!editing;draft=[];player.walking=false;document.getElementById('panel').classList.toggle('show',editing);document.getElementById('edit').classList.toggle('active',editing)};
document.getElementById('resetTarget').onclick=()=>{player.target=null;player.walking=false};
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;draft=[];document.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('active',x===b))});
document.getElementById('finish').onclick=()=>{if(draft.length<3){alert('Servono almeno tre punti');return}zones.push({type:mode,depth:Number(document.getElementById('depth').value)||0,points:draft});draft=[];save()};
document.getElementById('cancel').onclick=()=>draft=[];
document.getElementById('undo').onclick=()=>{zones.pop();save()};
document.getElementById('clear').onclick=()=>{if(confirm('Eliminare tutte le zone?')){zones=[];draft=[];save()}};
document.getElementById('export').onclick=()=>{let blob=new Blob([JSON.stringify({version:1,zones},null,2)],{type:'application/json'});let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='room-of-memories-editor.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
document.getElementById('import').onclick=()=>document.getElementById('file').click();
document.getElementById('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let data=JSON.parse(await f.text());if(!Array.isArray(data.zones))throw Error('Formato non valido');zones=data.zones;draft=[];save()}catch(err){alert(err.message)}e.target.value=''};
function poly(points,fill,stroke){if(!points.length)return;ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=3;ctx.stroke()}
function drawPlayer(){if(!riseReady||!storyReady)return;const elapsed=introClock;if(!introDone){let idx=elapsed<2200?0:Math.min(riseSprites.length-1,Math.floor((elapsed-2200)/3000*riseSprites.length));let im=riseSprites[idx];if(elapsed>=5200&&player.dir!=='south'){const side=sprites[player.dir][0];if(side.complete&&side.naturalWidth)im=side;}if(im){let scale=80/(elapsed>=5200&&im!==riseSprites[idx]?im.height:riseSprites[riseSprites.length-1].height),h=im.height*scale,w=im.width*scale;ctx.imageSmoothingEnabled=false;ctx.drawImage(im,Math.round(player.x-w/2),Math.round(player.y-h),Math.round(w),Math.round(h))}return}if(!player.walking&&player.dir==='south'){let im=riseSprites[riseSprites.length-1];let h=80,w=im.width/im.height*h;ctx.imageSmoothingEnabled=false;ctx.drawImage(im,Math.round(player.x-w/2),Math.round(player.y-h),Math.round(w),Math.round(h));return}let frames=sprites[player.dir];let idx=player.walking?Math.floor(player.phase)%frames.length:0;let img=frames[idx];if(!img||!img.complete||!img.naturalWidth)return;let h=80,w=img.naturalWidth/img.naturalHeight*h;ctx.imageSmoothingEnabled=false;ctx.drawImage(img,Math.round(player.x-w/2),Math.round(player.y-h),Math.round(w),Math.round(h))}
function overlay(z){ctx.save();ctx.beginPath();ctx.moveTo(...z.points[0]);for(let p of z.points.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.clip();ctx.drawImage(bg,0,0,W,H);ctx.restore()}

// Story assets are embedded; no external network requests.
Object.assign(STORY_ASSETS,{"Cwest": ["./assets/images/cats-west-01.png", "./assets/images/cats-west-02.png", "./assets/images/cats-west-03.png", "./assets/images/cats-west-04.png", "./assets/images/cats-west-05.png", "./assets/images/cats-west-06.png"], "Vwest": ["./assets/images/cats-west-07.png", "./assets/images/cats-west-08.png", "./assets/images/cats-west-09.png", "./assets/images/cats-west-10.png", "./assets/images/cats-west-11.png", "./assets/images/cats-west-12.png"]});
const storyImgs={};let storyReady=false;
Promise.all(Object.entries(STORY_ASSETS).map(async ([key,value])=>{const load=src=>new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src});storyImgs[key]=Array.isArray(value)?await Promise.all(value.map(load)):await load(value)})).then(()=>storyReady=true).catch(console.error);
let introClock=0,wake1=false,wake2=false,dialog=null,sceneBusy=false,sceneState='waiting',sceneTime=0;
const mirror={x:72*MAP_SCALE,y:205*MAP_SCALE,approachX:100*MAP_SCALE,approachY:270*MAP_SCALE};
const secondMirror={x:275*MAP_SCALE,y:145*MAP_SCALE,approachX:275*MAP_SCALE,approachY:220*MAP_SCALE};
const thirdMirror={x:749*MAP_SCALE,y:145*MAP_SCALE,approachX:749*MAP_SCALE,approachY:220*MAP_SCALE};
const fourthMirror={x:950*MAP_SCALE,y:205*MAP_SCALE,approachX:924*MAP_SCALE,approachY:270*MAP_SCALE};
const finalMirror={x:512*MAP_SCALE,y:133*MAP_SCALE,approachX:512*MAP_SCALE,approachY:213*MAP_SCALE};
const leftOuterGlass=[[72,181],[80,180],[84,184],[87,191],[87,221],[84,228],[79,233],[70,237],[64,235],[61,230],[61,203],[64,193],[68,186]];
const leftInnerGlass=[[271,121],[279,119],[284,121],[287,126],[287,157],[285,163],[281,168],[271,170],[265,168],[262,163],[262,137],[264,129]];
const mirrorGlass=[
 leftOuterGlass,
 leftInnerGlass,
 leftInnerGlass.map(([x,y])=>[1024-x,y]),
 leftOuterGlass.map(([x,y])=>[1024-x,y]),
 [[505,96],[518,96],[529,101],[535,111],[537,123],[537,155],[534,163],[528,170],[495,170],[488,165],[484,156],[484,123],[487,112],[494,103]]
].map(outline=>outline.map(([x,y])=>[x*MAP_SCALE,y*MAP_SCALE]));
const mirrorReturnPhases=[null,'roomFade','afterItalyFade','afterKoreaFade','afterDepartureFade'];
const mirrorTiming={pause:2000,pan:3000,hold:2200,return:3000};
const finalMirrorTiming={pause:250,pan:650,hold:900,return:700,glow:650};
let activeMirror=mirror,mirrorLit=false,whiteStart=0,completedMirrors=0;

function activeMirrorTiming(){
 return activeMirror===finalMirror?finalMirrorTiming:mirrorTiming;
}

function drawCompletedMirrors(){
 ctx.fillStyle='#09080e';
 for(let i=0;i<completedMirrors;i++){
  const [first,...rest]=mirrorGlass[i];
  ctx.beginPath();
  ctx.moveTo(...first);
  for(const point of rest)ctx.lineTo(...point);
  ctx.closePath();
  ctx.fill();
 }
}
const returnToMirrorsDialogue=[
 ['V','Are we back?'],
 ['C','Looks like it.'],
 ['V','J?'],
 ['J','Yeah. I’m here.'],
 ['C','You’re still looking at the same spot.'],
 ['J','I know. I thought I’d get another second.'],
 ['V','Did it all happen like that?'],
 ['J','Pretty much. I’d forgotten he said sorry just for turning over.'],
 ['C','He really thought he was bothering you.'],
 ['J','I know. I’d been lying there for ten minutes hoping he’d turn around.'],
 ['V','Why didn’t you just ask him to?'],
 ['J','I’d spent months talking to him.'],
 ['J','Then he was right there and all I could come up with was “Are you awake?”'],
 ['C','Well, he got there in the end.'],
 ['J','Yeah. He did.'],
 ['V','I liked seeing you laugh by the river.'],
 ['J','I was trying so hard to look good in that photo.'],
 ['V','You did. Right after you stopped trying.'],
 ['J','…That’s sweet, V.'],
 ['C','The thumb did ruin it a little.'],
 ['J','Oh, it absolutely did.'],
 ['V','Do you think the mirror chose what to show us?'],
 ['J','I don’t know. I would’ve picked the kiss, if you’d asked me.'],
 ['C','What would you pick now?'],
 ['J','Maybe that bit on the street, when he asked if he could carry my bags.'],
 ['V','Before anything happened?'],
 ['J','Yeah. I still had the whole trip ahead of me.'],
 ['J','I remember thinking how nice that was.'],
 ['C','Should we try another mirror?'],
 ['J','In a minute.'],
 ['V','Okay.'],
 ['J','Will you two stay here with me?'],
 ['C','Where else would we go?']
];
const afterItalyDialogue=[
 ['V','J, can we ask you something?'],
 ['J','You’re going to ask anyway.'],
 ['C','Why didn’t you come home?'],
 ['J','I knew you were going to ask me that.'],
 ['V','We can’t ask Riccardo. At home, all he hears when we talk is meowing.'],
 ['J','Maybe that’s for the best. You two could ask him the same thing all night.'],
 ['C','Yeah. And now we’re asking you.'],
 ['J','Where do you want me to start?'],
 ['V','The last time you left.'],
 ['J','That evening I closed the door and heard the lock beep.'],
 ['J','I stood in the hall for a moment, in front of the keypad.'],
 ['C','Did you think you’d come back?'],
 ['J','I knew I wouldn’t be back that night.'],
 ['V','Did you almost go back inside?'],
 ['J','For a second. I wanted to say goodbye to you two.'],
 ['J','I knew it would be harder to leave if I saw you coming to meet me.'],
 ['C','Riccardo was with us. He kept looking at the door.'],
 ['J','When he heard the lift?'],
 ['C','Even when someone just walked past.'],
 ['J','…I used to do that too, when I was waiting for him.'],
 ['V','So what happened?'],
 ['J','If I only tell you about that last night, it’ll sound like it all started there.'],
 ['C','When did it start, then?'],
 ['J','I don’t know. I remember one night he asked me what I wanted.'],
 ['J','I asked if we could talk about it the next day.'],
 ['V','And the next day?'],
 ['J','We had breakfast.'],
 ['C','Would you tell us if you knew why you didn’t come back?'],
 ['J','I think I know. It’s hard to say out loud.'],
 ['V','Even to us?'],
 ['J','Especially to you. I was used to opening that door and finding you there.'],
 ['J','I never even thought about it.'],
 ['C','I was usually on the bed.'],
 ['J','I know. As soon as I opened the door, I could hear you jump down.'],
 ['J','You’d come to meet me before I’d even taken my shoes off.'],
 ['V','What do you want to do now?'],
 ['J','For now… can you stay here a little longer?'],
 ['C','Yeah. All three of us are here.']
];
const secondMirrorDialogue=[
 ['V','There’s another one.'],
 ['C','You said you wanted a minute.'],
 ['J','I know. I can see it.']
];
const cats={C:{x:485*MAP_SCALE,y:350*MAP_SCALE,visible:false},V:{x:540*MAP_SCALE,y:350*MAP_SCALE,visible:false}};
const afterKoreaDialogue=[
 ['C','I spent months on that bed. I’d forgotten how strange it felt the first day.'],
 ['V','I remembered the box. I forgot you two went outside to give us some space.'],
 ['J','Riccardo wanted to come back in and see how you were doing.'],
 ['J','I told him to wait. A minute later, I was the one looking through the door.'],
 ['C','We could see both of you.'],
 ['J','Then we were a lot less discreet than I thought.'],
 ['V','Did you like that place?'],
 ['J','Yeah. That first night on the terrace, I thought we could finally stop counting the days.'],
 ['J','Until he arrived, until he found work, until we could bring you over.'],
 ['J','We were all there. We could just sit.'],
 ['C','Did you think it would be easier once everybody was there?'],
 ['J','Yeah. And it was, a little. I slept so well that night.'],
 ['V','Can you still remember that after seeing the fight again?'],
 ['J','Yeah. Before I went into the mirror, I mostly remembered those last few nights.'],
 ['J','I’d forgotten how he put his phone down to hug me when he got the job.'],
 ['C','Was it nice to see that again?'],
 ['J','I smiled. Then I noticed I was smiling and wanted to stop.'],
 ['V','Why?'],
 ['J','I felt like I had to pick how I was supposed to feel.'],
 ['J','I was happy to see him there, and I was still angry about the fight. All at once.'],
 ['C','When he asked you to forgive him in the mirror, were you already thinking about leaving?'],
 ['J','No. That was our first big fight. I just wanted to finish what I was saying.'],
 ['V','And when he let you finish?'],
 ['J','I told him I’d felt alone. I’d been holding that word in my mouth the whole time.'],
 ['J','Once I said it, I just felt tired.'],
 ['C','Did he stay?'],
 ['J','He sat down. He asked if I wanted a glass of water.'],
 ['J','I said yes, but I asked him to stay where he was for another minute.'],
 ['V','So you managed to talk that night.'],
 ['J','A little. I was still angry. I still wanted him to sit there.'],
 ['V','Was it after a different fight that you decided to leave?'],
 ['J','Yeah. Much later, after our last fight.'],
 ['V','When the third mirror lit up, you said you wanted to wake up. Do you still want to?'],
 ['J','Yeah. I was in a hurry before. Now I’d like to sit here with you for a minute.'],
 ['C','Can I sit on this side?'],
 ['J','You can come a bit closer.']
];
const afterDepartureDialogue=[
 [
  "C",
  "Is it over?"
 ],
 [
  "V",
  "The fourth mirror went dark."
 ],
 [
  "C",
  "J?"
 ],
 [
  "J",
  "I hear you. Give me a second."
 ],
 [
  "C",
  "Earlier, when you said “enough”… enough of what?"
 ],
 [
  "J",
  "I just wanted us to stop talking. Every time one of us spoke, the other was ready to answer."
 ],
 [
  "C",
  "I thought you meant you’d had enough of him."
 ],
 [
  "J",
  "When I left, I knew I wasn’t coming back that night. The next day felt a long way off."
 ],
 [
  "V",
  "When did it start getting so hard to talk to each other?"
 ],
 [
  "J",
  "I couldn’t tell you the day. At some point, when something bothered me, I started waiting."
 ],
 [
  "J",
  "I’d tell myself, “I’ll bring it up tomorrow, when we’re both calm.”"
 ],
 [
  "C",
  "Did you tell him the next day?"
 ],
 [
  "J",
  "Sometimes. Other times he’d get home and tell me something silly that happened at work."
 ],
 [
  "J",
  "And I wanted to hear the rest. A week later it would all come out in some other fight."
 ],
 [
  "V",
  "And for him, it came out all at once."
 ],
 [
  "J",
  "Yeah. When he said, “We’re talking about today,” I heard, “You made the rest of it up.”"
 ],
 [
  "J",
  "Maybe he just wanted to know where to start."
 ],
 [
  "C",
  "Did he ever say that?"
 ],
 [
  "J",
  "No. It’s something I can imagine now. That night I was sure I knew what he meant."
 ],
 [
  "V",
  "He seemed just as sure he knew what you meant."
 ],
 [
  "J",
  "Yeah. He said, “You’re angry at me whatever I say.” That made me even angrier."
 ],
 [
  "J",
  "I still wanted to hear something from him. I couldn’t have told him what it was."
 ],
 [
  "C",
  "You said you wanted him to hug you."
 ],
 [
  "J",
  "Yeah. If he’d asked while we were yelling, I think I’d have told him to leave me alone."
 ],
 [
  "J",
  "And then maybe I’d have wished he hadn’t listened."
 ],
 [
  "C",
  "How could he have known?"
 ],
 [
  "J",
  "He couldn’t. I only worked it out when the bags were already at my feet."
 ],
 [
  "V",
  "When you saw us by the table, did you remember what those nights were like?"
 ],
 [
  "J",
  "I remembered the table. Even the noise the stool made when I moved it."
 ],
 [
  "J",
  "I’d forgotten how often we’d turn everything off and stay there talking."
 ],
 [
  "C",
  "I liked it when you stayed there."
 ],
 [
  "J",
  "I know. One night I carried you to bed and you went straight back under the table."
 ],
 [
  "J",
  "R said we should just leave you a blanket there."
 ],
 [
  "V",
  "What are you thinking about now?"
 ],
 [
  "J",
  "Bringing you home. Then that doorway. I keep going back and forth."
 ],
 [
  "C",
  "Sometimes I still wait to hear you punch in the code."
 ],
 [
  "J",
  "Really?"
 ],
 [
  "C",
  "Yeah. Sometimes it’s R. I know his footsteps as soon as he opens the door."
 ],
 [
  "J",
  "And you still go to the door?"
 ],
 [
  "C",
  "Of course. It’s him."
 ]
];
const finalMirrorDialogue=[
 [
  "V",
  "J. The frame."
 ],
 [
  "C",
  "Why is it lighting up now?"
 ],
 [
  "J",
  "I don’t know. I thought it was over."
 ],
 [
  "V",
  "Was that the last time you were with R?"
 ],
 [
  "J",
  "Yeah. I haven’t seen him since that night."
 ],
 [
  "C",
  "Then what’s left to see?"
 ],
 [
  "J",
  "That’s what I’d like to know too."
 ]
];
const fourthMirrorDialogue=[
 ['C','The fourth one lit up.'],
 ['V','J, do you want to wait a little longer?'],
 ['J','Give me a second. I’m getting up.'],
 ['C','You were in a hurry to wake up before.'],
 ['J','I just wanted it to be over. Now I want to see what’s there.'],
 ['V','Are we coming with you?'],
 ['J','Yeah. Stay close.']
];
const thirdMirrorDialogue=[
 ['C','Another one lit up.'],
 ['V','I saw it. Wait a second.'],
 ['C','Do you think J noticed?'],
 ['J','I noticed. Let’s go in. The sooner we finish, the sooner I can wake up.'],
 ['C','You still think this is a dream?'],
 ['J','…I hope so.']
];
function say(lines,done){dialog={lines,index:0,start:performance.now(),done};}
function advanceDialog(){if(!dialog)return;const line=dialog.lines[dialog.index][1];if(performance.now()<dialog.start)return;if(performance.now()-dialog.start<line.length*27){dialog.start=performance.now()-line.length*27;return}if(++dialog.index<dialog.lines.length){dialog.start=performance.now()+450;return}const done=dialog.done;dialog=null;if(done)done()}
function startFx(key){sceneState='fx'+key;sceneTime=performance.now()}
function ease(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
function returnToMirrors(now,phase='roomFade'){
 apartmentActive=false;
 introDone=true;
 editing=false;
 draft=[];
 sceneBusy=true;
 sceneState=phase;
 sceneTime=now;
 zoom=normalZoom;
 completedMirrors=Math.max(0,mirrorReturnPhases.indexOf(phase));
 if(completedMirrors>0)saveCompletedMirrors(completedMirrors);
 const memoryReturn=completedMirrors>0;
 Object.assign(player,{x:512*MAP_SCALE,y:(memoryReturn?396:324)*MAP_SCALE,dir:memoryReturn?'north':'south',target:null,walking:false});
 Object.assign(cats.C,{x:448*MAP_SCALE,y:348*MAP_SCALE,dir:'south',visible:true});
 Object.assign(cats.V,{x:576*MAP_SCALE,y:348*MAP_SCALE,dir:'south',visible:true});
 activeMirror=secondMirror;
 mirrorLit=false;
 document.getElementById('panel').classList.remove('show');
 document.getElementById('edit').classList.remove('active');
}

function updateStory(now){if(!introDone||!storyReady||editing)return;
 if(sceneState==='roomFade'&&now-sceneTime>=4600){
  sceneState='roomReflection';
  say(returnToMirrorsDialogue,()=>{
   sceneState='roomPause';
   sceneTime=performance.now();
  });
 }
 if(sceneState==='afterItalyFade'&&now-sceneTime>=4600){
  sceneState='afterItalyTalk';
  say(afterItalyDialogue,()=>{
   activeMirror=thirdMirror;
   sceneState='roomPause';
   sceneTime=performance.now();
  });
 }
 if(sceneState==='afterKoreaFade'&&now-sceneTime>=4600){
  sceneState='afterKoreaTalk';
  say(afterKoreaDialogue,()=>{
   activeMirror=fourthMirror;
   sceneState='roomPause';
   sceneTime=performance.now();
  });
 }
 if(sceneState==='afterDepartureFade'&&now-sceneTime>=4600){
  sceneState='afterDepartureTalk';
  say(afterDepartureDialogue,()=>{
   activeMirror=finalMirror;
   sceneState='roomPause';
   sceneTime=performance.now();
  });
 }
 const timing=activeMirrorTiming();
 if(sceneState==='roomPause'&&now-sceneTime>=timing.pause){
  sceneState='mirrorPan';
  sceneTime=now;
 }
 if(sceneState==='secondMirrorPause'&&now-sceneTime>=1000){
  sceneState='secondMirrorReady';
  sceneBusy=false;
  document.getElementById('toolbar').style.display='flex';
 }
 if(sceneState==='waiting'&&player.y<=480*MAP_SCALE&&player.y-(canvas.height/zoom/2)<=310*MAP_SCALE){sceneBusy=true;player.walking=false;player.target=null;player.dir='north';startFx('C')}
 if(sceneState==='fxC'&&now-sceneTime>=2500){cats.C.visible=true;sceneState='settleC';sceneTime=now}
 if(sceneState==='settleC'&&now-sceneTime>=1000){sceneState='talkC';say([['J','C?! What are you doing here?'],['C','How should I know?'],['C','Wait a second...'],['C','I CAN TALK?!'],['J','What the...?!']],()=>{sceneState='pauseV';sceneTime=performance.now()})}
 if(sceneState==='pauseV'&&now-sceneTime>=700)startFx('V');
 if(sceneState==='fxV'&&now-sceneTime>=2500){cats.V.visible=true;sceneState='settleV';sceneTime=now}
 if(sceneState==='settleV'&&now-sceneTime>=1000){sceneState='talkV';say([['C',"Oh no... Even here you’re following me?!"],['V','What did you just say?!'],['V','Wait... You can talk?!'],['V','WAIT! I CAN TALK TOO?!'],['C','This is ridiculous...'],['J','Okay... Does anyone know where we are?'],['C','No idea.'],['V','And why are there so many mirrors?'],['J','I have a feeling we’re supposed to find out.']],()=>{sceneState='mirrorPan';sceneTime=performance.now()})}
 if(sceneState==='mirrorPan'&&now-sceneTime>=timing.pan){mirrorLit=true;sceneState='mirrorHold';sceneTime=now}
 if(sceneState==='mirrorHold'&&now-sceneTime>=timing.hold){sceneState='mirrorReturn';sceneTime=now}
 if(sceneState==='mirrorReturn'&&now-sceneTime>=timing.return){
  player.dir=activeMirror===finalMirror?'north':activeMirror.x>player.x?'east':'west';
  cats.C.dir=player.dir==='west'?'west':'south';
  cats.V.dir=cats.C.dir;
  if(activeMirror===finalMirror){
   sceneState='finalMirrorTalk';
   say(finalMirrorDialogue,()=>{
    sceneState='finalMirrorReady';
    sceneBusy=false;
    document.getElementById('toolbar').style.display='flex';
   });
  }else if(activeMirror===fourthMirror){
   sceneState='fourthMirrorTalk';
   say(fourthMirrorDialogue,()=>{
    sceneState='fourthMirrorReady';
    sceneBusy=false;
    document.getElementById('toolbar').style.display='flex';
   });
  }else if(activeMirror===thirdMirror){
   sceneState='thirdMirrorTalk';
   say(thirdMirrorDialogue,()=>{
    sceneState='thirdMirrorReady';
    sceneBusy=false;
    document.getElementById('toolbar').style.display='flex';
   });
  }else if(activeMirror===secondMirror){
   sceneState='mirrorTalk';
   say(secondMirrorDialogue,()=>{
    sceneState='secondMirrorPause';
    sceneTime=performance.now();
   });
  }else{
   sceneState='mirrorTalk';
   say([['J','Did you see that?'],['V','Why is that mirror glowing?'],['J','What could it mean?'],['C',"Well... There's only one way to find out."],['V','For once, I agree with you.']],()=>{
    sceneState='mirrorReady';
    sceneBusy=false;
   });
  }
 }
 if(sceneState==='mirrorReady'&&Math.hypot(player.x-mirror.approachX,player.y-mirror.approachY)<85*MAP_SCALE){player.walking=false;player.target=null;player.dir='north';sceneBusy=true;sceneState='whiteout';whiteStart=now;}
 if(sceneState==='secondMirrorReady'&&canStartPorto()&&Math.hypot(player.x-secondMirror.approachX,player.y-secondMirror.approachY)<55*MAP_SCALE){
  player.walking=false;
  player.target=null;
  player.dir='north';
  sceneBusy=true;
  sceneState='secondWhiteout';
  whiteStart=now;
 }
 if(sceneState==='finalMirrorReady'&&Math.hypot(player.x-finalMirror.approachX,player.y-finalMirror.approachY)<55*MAP_SCALE){
  player.walking=false;
  player.target=null;
  player.dir='north';
  sceneBusy=true;
  sceneState='fifthWhiteout';
  whiteStart=now;
  document.getElementById('mirrorTests').style.display='none';
 }
 const fourthReady=sceneState==='fourthMirrorReady';
 if((fourthReady?canStartSupplies():sceneState==='thirdMirrorReady'&&canStartKoreaRoom())&&
    Math.hypot(player.x-activeMirror.approachX,player.y-activeMirror.approachY)<55*MAP_SCALE){
  player.walking=false;
  player.target=null;
  player.dir='north';
  sceneBusy=true;
  sceneState=fourthReady?'fourthWhiteout':'thirdWhiteout';
  whiteStart=now;
 }
}
function drawCat(key,now){const a=cats[key];if(!a.visible)return;const fs=storyImgs[a.dir==='west'?key+'west':key];const f=fs[Math.floor(now/260)%fs.length];const h=key==='C'?40:34,w=h*f.width/f.height;ctx.imageSmoothingEnabled=false;ctx.drawImage(f,a.x-w/2,a.y-h,w,h)}
function drawActors(now){const actors=[{y:player.y,draw:drawPlayer},...Object.keys(cats).map(k=>({y:cats[k].y,draw:()=>drawCat(k,now)}))];actors.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());if(sceneState==='fxC'||sceneState==='fxV'){const a=cats[sceneState.slice(-1)],p=Math.max(0,Math.min(.999,(now-sceneTime)/2500)),f=storyImgs.fx[Math.floor(p*storyImgs.fx.length)];const h=95,w=h*f.width/f.height;ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(f,a.x-w/2,a.y-18-h/2,w,h);ctx.restore()}}
function drawAnchoredBubble(bubble,x,y,width,height,speakerX){
 // Stretch the two straight sections so the original tail stays under the speaker.
 const corner=width*.09, halfTail=width*.06;
 const tail=Math.max(corner+halfTail,Math.min(width-corner-halfTail,speakerX-x));
 const sourceEdges=[0,.09,.44,.56,.91,1];
 const edges=[0,corner,tail-halfTail,tail+halfTail,width-corner,width];
 for(let i=0;i<edges.length-1;i++){
  const sliceWidth=edges[i+1]-edges[i];
  if(sliceWidth<=0)continue;
  ctx.drawImage(bubble,bubble.width*sourceEdges[i],0,
   bubble.width*(sourceEdges[i+1]-sourceEdges[i]),bubble.height,
   x+edges[i],y,sliceWidth,height);
 }
}

function drawDialogue(now){
 if(!dialog||!storyReady||now<dialog.start)return;
 const [who,line]=dialog.lines[dialog.index];
 const catsHome=sceneState==='catsHome',florence=sceneState==='florence';
 const koreaPicture=Object.hasOwn(koreaPictures,sceneState);
 const koreaRoom=sceneState==='koreaRoom'||sceneState==='koreaJob'||koreaPicture;
 const secondMirrorMemory=sceneState==='porto'||sceneState==='pisa'||catsHome||florence;
 const pastSpeaker=who==='Jpast'||who==='R';
 const observing=(secondMirrorMemory||koreaRoom)&&!pastSpeaker;
 const cinematicActors=koreaRoom?currentKoreaActors():catsHome&&pastSpeaker?catMeetingActors:florence&&pastSpeaker?florencePastActors:secondMirrorMemory?memoryActors:apartmentActive?apartmentActors:eiffelActive?eiffelActors:bistroActive?bistroActors:parisActive?parisActors:null;
 const actor=cinematicActors?cinematicActors[who]:(who==='J'?player:cats[who]);
 const spriteHeight=cinematicActors?actor.h:who==='J'?80:who==='C'?40:34;
 const headY=actor.headY??(actor.y-spriteHeight);
 const observerJ=koreaRoom?currentKoreaActors().J:memoryActors.J;
 const balloonHeadY=observing?Math.min(headY,observerJ.y-observerJ.h):headY;
 const dpr=devicePixelRatio||1;
 const width=canvas.width/dpr,height=canvas.height/dpr;
 const x=(actor.x-camX)*zoom/dpr,y=(balloonHeadY-camY)*zoom/dpr;
 const bubbleWidth=Math.min(width-18,Math.max(185,Math.min(310,line.length*6+36)));
 const bubbleHeight=104;
 const bx=Math.max(9,Math.min(width-bubbleWidth-9,x-bubbleWidth/2));
 let by=Math.max(8,Math.min(height-bubbleHeight-8,y-bubbleHeight-4));
 const belowSpeaker=koreaPicture&&pastSpeaker&&y<bubbleHeight+12;
 if(belowSpeaker){
  by=Math.min(height-bubbleHeight-8,(actor.y-camY)*zoom/dpr+7);
 }

 ctx.save();
 ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.imageSmoothingEnabled=true;
 if(belowSpeaker){
  ctx.save();
  ctx.translate(0,2*by+bubbleHeight);
  ctx.scale(1,-1);
  drawAnchoredBubble(storyImgs.bubble,bx,by,bubbleWidth,bubbleHeight,x);
  ctx.restore();
 }else if(bistroActive||eiffelActive||apartmentActive||secondMirrorMemory||koreaRoom||sceneState==='afterItalyTalk'||sceneState==='afterKoreaTalk'||sceneState==='afterDepartureTalk'||sceneState==='finalMirrorTalk')drawAnchoredBubble(storyImgs.bubble,bx,by,bubbleWidth,bubbleHeight,x);
 else ctx.drawImage(storyImgs.bubble,bx,by,bubbleWidth,bubbleHeight);
 ctx.fillStyle='#302139';
 ctx.font='bold 12px Georgia, "Noto Serif", serif';
 ctx.textAlign='center';
 ctx.fillText(who==='Jpast'?'J':who,bx+bubbleWidth/2,by+22);
 ctx.font='bold 14px Georgia, "Noto Serif", serif';
 const count=Math.max(0,Math.floor((now-dialog.start)/27));
 const lines=[];
 let current='';
 for(const word of line.split(' ')){
  const next=current?current+' '+word:word;
  if(ctx.measureText(next).width>bubbleWidth-32&&current){
   lines.push(current);
   current=word;
  }else current=next;
 }
 if(current)lines.push(current);
 let remaining=count;
 lines.slice(0,3).forEach((text,i)=>{
  ctx.fillText(text.slice(0,Math.max(0,remaining)),bx+bubbleWidth/2,by+49+i*16);
  remaining-=text.length+1;
 });
 ctx.restore();
}

const parisImgs={};let parisReady=false,parisActive=false,parisStart=0,parisPhase='fade',parisPhaseTime=0,parisFocus=0;
const parisActors={Jpast:{x:754,y:635,h:100},R:{x:754,y:516,h:107},J:{x:965,y:620,h:100},C:{x:914,y:637,h:48},V:{x:1011,y:645,h:40}};
const PARIS_SRC={map:'./assets/images/paris-street.png',past:'./assets/images/paris-j.png',r:'./assets/images/paris-r.png'};
Promise.all(Object.entries(PARIS_SRC).map(([k,src])=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>{parisImgs[k]=im;res()};im.onerror=rej;im.src=src}))).then(()=>parisReady=true).catch(console.error);
const parisFirst=[['C','Hey... Why am I transparent?!'],['V','We all are! We look like ghosts!'],['J','That is so strange...'],['C','Okay... Where are we now?'],['V','And why are there two of you?'],['J','Wait... I know this place.'],['J',"This is Paris... It’s the first time R and I met in person."]];
const parisPast=[['R','Hey! You made it!'],['Jpast',"Finally! It’s so nice to meet you in person!"],['R',"It’s a little strange, isn’t it? After all those months of talking online."],['Jpast','I know. It feels like we already know each other.'],['R','How was your flight?'],['Jpast',"Long... I’m tired, but I’m really happy to be here."],['R','Well, welcome to Paris.'],['Jpast','Thank you.'],['R','Do you want me to help you with your luggage?'],['Jpast','Oh, thank you!']];
const parisLast=[['C',"Speaking of R... Why haven’t you been home for the past few days?"],['V',"Yeah... We’ve been wondering about that too."],['J',"It’s... complicated."],['C','Complicated?'],['J',"I don’t really want to talk about it right now."],['V','Okay...']];
function parisSet(phase){parisPhase=phase;parisPhaseTime=performance.now()}
function parisDraw(now){
 const t=now-parisPhaseTime;
 if(parisPhase==='fade'&&t>=4600){parisSet('first');say(parisFirst,()=>parisSet('panPast'))}
 else if(parisPhase==='panPast'&&t>=1900){parisSet('past');say(parisPast,()=>parisSet('panBack'))}
 else if(parisPhase==='panBack'&&t>=1900){parisSet('last');say(parisLast,()=>parisSet('whiteout'))}
 parisFocus=parisPhase==='panPast'?ease(t/1900):parisPhase==='past'?1:parisPhase==='panBack'?1-ease(t/1900):0;
 const iw=parisImgs.map.width,ih=parisImgs.map.height;
 zoom=Math.max(canvas.width/iw,canvas.height/ih,canvas.width/560); // keep the scene close, with a slow pan between groups
 const fx=944+(754-944)*parisFocus,fy=565+(550-565)*parisFocus;
 camX=Math.max(0,Math.min(Math.max(0,iw-canvas.width/zoom),fx-canvas.width/zoom/2));camY=Math.max(0,Math.min(Math.max(0,ih-canvas.height/zoom),fy-canvas.height/zoom/2));
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#151122';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.setTransform(zoom,0,0,zoom,-camX*zoom,-camY*zoom);ctx.imageSmoothingEnabled=false;ctx.drawImage(parisImgs.map,0,0);
 const images={Jpast:parisImgs.past,R:parisImgs.r,J:sprites.west[0],C:storyImgs.Cwest[Math.floor(now/260)%storyImgs.Cwest.length],V:storyImgs.Vwest[Math.floor(now/260)%storyImgs.Vwest.length]};
 Object.entries(parisActors).sort((a,b)=>a[1].y-b[1].y).forEach(([k,a])=>{const im=images[k];if(!im||!im.width)return;const w=a.h*im.width/im.height;ctx.save();ctx.globalAlpha=['J','C','V'].includes(k)?.48:1;ctx.drawImage(im,a.x-w/2,a.y-a.h,w,a.h);ctx.restore()});
 drawDialogue(now);if(parisPhase==='fade'){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1-ease(t/4000);ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore()}
 if(parisPhase==='whiteout'){
  drawWhiteout(t,(parisActors.J.x-camX)*zoom,(parisActors.J.y-parisActors.J.h*.5-camY)*zoom);
 }
 document.getElementById('toolbar').style.display='none';document.getElementById('help').style.display='none';
}


function drawWhiteout(elapsed,x,y){
 const progress=Math.min(1,elapsed/4000);
 ctx.save();
 ctx.setTransform(1,0,0,1,0,0);
 if(progress===1){
  ctx.fillStyle='#fff';
 }else{
  const reach=Math.max(Math.hypot(x,y),Math.hypot(canvas.width-x,y),Math.hypot(x,canvas.height-y),Math.hypot(canvas.width-x,canvas.height-y));
  const radius=30+reach*1.5*ease(progress);
  const glow=ctx.createRadialGradient(x,y,radius*.62,x,y,radius);
  glow.addColorStop(0,'#fff');
  glow.addColorStop(.6,'rgba(255,255,255,.95)');
  glow.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=glow;
 }
 ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.restore();
}

const bistroMap=new Image();
bistroMap.src='./assets/images/paris-bistro.png';
let bistroActive=false,bistroPhase='fade',bistroTime=0;
const bistroActors={
 J:{x:600,y:680,h:145},
 C:{x:541,y:697,h:66},
 V:{x:661,y:700,h:56},
 Jpast:{x:905,headY:717},
 R:{x:912,headY:884}
};
const bistroArrival=[
 ['V','Where are we now?'],
 ['C','Somewhere with butter. That’s an improvement.'],
 ['J','Wait. I know this place.'],
 ['J','Riccardo and I had our first dinner together here.'],
 ['V','Which table?'],
 ['J','That one, by the wall. We ordered escargots.']
];
const bistroMemory=[
 ['R','Well? Are you going to try one?'],
 ['Jpast','I will if you stop watching me like this is a test.'],
 ['R','I just want to see what you think.'],
 ['Jpast','Oh. That’s really good. I thought it would be chewy.'],
 ['R','Try dipping the bread in the garlic butter.'],
 ['Jpast','Hey. Leave me some.'],
 ['Jpast','…Riccardo?'],
 ['R','Yeah?'],
 ['Jpast','Why do you keep looking at my boobs?'],
 ['R','I wasn’t! I was looking at the bread.'],
 ['Jpast','The bread’s on the table, Riccardo.'],
 ['R','Right. …Could you pass me the bread?']
];
const bistroAfter=[
 ['C','Our human is a pig.'],
 ['V','A pig with very strong opinions about garlic butter.'],
 ['J','Ha… I forgot how red he turned.'],
 ['J','I didn’t think I’d get to hear him say that again.']
];

function bistroSet(phase){bistroPhase=phase;bistroTime=performance.now()}
function bistroDraw(now){
 const elapsed=now-bistroTime;
 if(bistroPhase==='fade'&&elapsed>=4600){
  bistroSet('arrival');
  say(bistroArrival,()=>bistroSet('panTable'));
 }else if(bistroPhase==='panTable'&&elapsed>=1900){
  bistroSet('memory');
  say(bistroMemory,()=>bistroSet('panBack'));
 }else if(bistroPhase==='panBack'&&elapsed>=1900){
  bistroSet('after');
  say(bistroAfter,()=>bistroSet('whiteout'));
 }

 const focus=bistroPhase==='panTable'?ease(elapsed/1900):bistroPhase==='memory'?1:bistroPhase==='panBack'?1-ease(elapsed/1900):0;
 const iw=bistroMap.naturalWidth,ih=bistroMap.naturalHeight;
 zoom=Math.max(canvas.width/900,canvas.height/ih);
 const focusX=600+(900-600)*focus,focusY=638+(795-638)*focus;
 camX=Math.max(0,Math.min(iw-canvas.width/zoom,focusX-canvas.width/zoom/2));
 camY=Math.max(0,Math.min(ih-canvas.height/zoom,focusY-canvas.height/zoom/2));
 ctx.setTransform(zoom,0,0,zoom,-camX*zoom,-camY*zoom);
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(bistroMap,0,0);
 const frame=Math.floor(now/260);
 const southSprites={
  J:riseSprites[riseSprites.length-1],
  C:storyImgs.C[frame%storyImgs.C.length],
  V:storyImgs.V[frame%storyImgs.V.length]
 };
 ctx.save();
 ctx.globalAlpha=.48;
 for(const [key,im] of Object.entries(southSprites)){
  const actor=bistroActors[key];
  const width=actor.h*im.width/im.height;
  ctx.drawImage(im,actor.x-width/2,actor.y-actor.h,width,actor.h);
 }
 ctx.restore();
 drawDialogue(now);
 if(bistroPhase==='whiteout'){
  const actor=bistroActors.J;
  drawWhiteout(elapsed,(actor.x-camX)*zoom,(actor.y-actor.h*.5-camY)*zoom);
 }
 if(bistroPhase==='fade'){
  ctx.save();
  ctx.setTransform(1,0,0,1,0,0);
  ctx.globalAlpha=1-ease(elapsed/4000);
  ctx.fillStyle='#fff';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.restore();
 }
}


const eiffelMap=new Image();
eiffelMap.src='./assets/images/paris-eiffel.png';
let eiffelActive=false,eiffelPhase='fade',eiffelTime=0;
const eiffelActors={
 Jpast:{x:337,headY:425},
 R:{x:151,headY:515},
 J:{x:1150,y:672,h:202},
 C:{x:1025,y:697,h:76},
 V:{x:1261,y:693,h:64}
};
const eiffelPhoto=[
 ['Jpast','Come on, Riccardo. You’ve got this.'],
 ['R','I can get your boots in, or I can get the top of the tower.'],
 ['Jpast','Tilt the phone up a little.'],
 ['R','Now I’ve lost both boots.'],
 ['Jpast','Paris will survive. Just make sure you get my face.'],
 ['R','You’re looking the other way.'],
 ['Jpast','That’s the idea.'],
 ['R','Right. I knew that.'],
 ['Jpast','Here. I’ll look at the tower.'],
 ['Jpast','Take the picture whenever you like what you see.'],
 ['R','…Okay. I got one.'],
 ['Jpast','And?'],
 ['R','I got your face, the tower… and a bit of my thumb.'],
 ['Jpast','See? You got all three of us in. Now take another one.']
];
const eiffelObservers=[
 ['C','Our human really makes taking a picture look hard.'],
 ['V','I thought he was going to ask the tower to move.'],
 ['J','Heh. He just gets nervous when I’m waiting.'],
 ['C','You were lying down. How much more patient could you look?'],
 ['J','I was waiting very intensely.'],
 ['V','I could tell. You hadn’t moved a muscle.'],
 ['C','Neither had he. I think he was holding his breath.'],
 ['J','He does that when he’s trying to get something right.'],
 ['V','Did you even care if the picture was good?'],
 ['J','Of course I did. I’d been holding that pose forever.'],
 ['C','And yet you’re smiling.'],
 ['J','He made me laugh. It was hard to stay annoyed at him.'],
 ['V','You make it sound like you tried.'],
 ['J','For about three seconds.'],
 ['C','Think he’s got it this time?'],
 ['J','…Give him a second.']
];

function eiffelSet(phase){eiffelPhase=phase;eiffelTime=performance.now()}

function eiffelCameraOffset(focus,visible,world){
 return Math.max(0,Math.min(world-visible,focus-visible/2));
}

function eiffelDraw(now){
 const elapsed=now-eiffelTime;
 if(eiffelPhase==='fade'&&elapsed>=4600){
  eiffelSet('photo');
  say(eiffelPhoto,()=>eiffelSet('panObservers'));
 }else if(eiffelPhase==='panObservers'&&elapsed>=2600){
  eiffelSet('observers');
  say(eiffelObservers,()=>eiffelSet('whiteout'));
 }

 const iw=eiffelMap.naturalWidth,ih=eiffelMap.naturalHeight;
 const pan=eiffelPhase==='panObservers'?ease(elapsed/2600):eiffelPhase==='observers'||eiffelPhase==='whiteout'?1:0;
 const closeZoom=Math.min(canvas.width/550,canvas.height/440);
 zoom=Math.max(closeZoom,canvas.width/iw,canvas.height/ih);
 const focusX=265+(1143-265)*pan;
 camX=eiffelCameraOffset(focusX,canvas.width/zoom,iw);
 camY=eiffelCameraOffset(571,canvas.height/zoom,ih);

 ctx.setTransform(1,0,0,1,0,0);
 ctx.fillStyle='#151122';
 ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.setTransform(zoom,0,0,zoom,-camX*zoom,-camY*zoom);
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(eiffelMap,0,0);

 if(pan>0){
  const frame=Math.floor(now/260);
  const westSprites={
   J:sprites.west[0],
   C:storyImgs.Cwest[frame%storyImgs.Cwest.length],
   V:storyImgs.Vwest[frame%storyImgs.Vwest.length]
  };
  ctx.save();
  ctx.globalAlpha=.48*pan;
  for(const [key,image] of Object.entries(westSprites)){
   const actor=eiffelActors[key];
   const width=actor.h*image.width/image.height;
   ctx.drawImage(image,actor.x-width/2,actor.y-actor.h,width,actor.h);
  }
  ctx.restore();
 }
 drawDialogue(now);
 if(eiffelPhase==='whiteout'){
  const actor=eiffelActors.J;
  drawWhiteout(elapsed,(actor.x-camX)*zoom,(actor.y-actor.h*.5-camY)*zoom);
 }
 if(eiffelPhase==='fade'){
  ctx.save();
  ctx.setTransform(1,0,0,1,0,0);
  ctx.globalAlpha=1-ease(elapsed/4000);
  ctx.fillStyle='#fff';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.restore();
 }
}


const apartmentMap=new Image();
apartmentMap.src='./assets/images/paris-apartment.png';
let apartmentActive=false,apartmentPhase='fade',apartmentTime=0;
const apartmentActors={
 Jpast:{x:200,headY:804},
 R:{x:200,headY:911},
 C:{x:518,y:616,h:83},
 J:{x:635,y:630,h:196},
 V:{x:755,y:618,h:70}
};
const apartmentBed=[
 ['Jpast','Are you still awake?'],
 ['R','Yeah. I thought you’d fallen asleep.'],
 ['Jpast','I was trying to. Then you turned over.'],
 ['R','Sorry.'],
 ['Jpast','I didn’t say it was a bad thing.'],
 ['R','Oh.'],
 ['Jpast','You can look at me, you know.'],
 ['R','I was looking at you.'],
 ['Jpast','Until I looked back.'],
 ['R','Yeah. That’s the part I’m having trouble with.'],
 ['Jpast','You were much braver on the phone.'],
 ['R','On the phone I could get up and walk around while I thought of something to say.'],
 ['Jpast','Do you want to get up and walk around now?'],
 ['R','No. I like it here.'],
 ['Jpast','Good. Me too.'],
 ['R','I thought I’d be less nervous by now.'],
 ['Jpast','I’m nervous too.'],
 ['R','Really?'],
 ['Jpast','Riccardo, I asked if you were awake while you were looking right at me.'],
 ['R','I thought you were just being polite.'],
 ['Jpast','It was the only thing I could think of to say.'],
 ['R','Can I tell you what I’m thinking?'],
 ['Jpast','Please. I’m running out of questions.'],
 ['R','I want to kiss you.']
];
const apartmentObservers=[
 ['C','Oh. He actually said it.'],
 ['V','Shh. She’s moving closer.'],
 ['C','I know. I can see her.'],
 ['V','Then stop talking.'],
 ['J','You can both stop whispering. They can’t hear us.'],
 ['C','I know. It still feels like they can.'],
 ['V','…Was that your first kiss?'],
 ['J','Yeah.'],
 ['C','You both went very quiet after.'],
 ['J','He was smiling. So was I.'],
 ['V','Were you still nervous?'],
 ['J','A little. I remember thinking I didn’t want either of us to say anything yet.'],
 ['C','We can be quiet for a bit.'],
 ['J','Thanks, C.']
];

function apartmentSet(phase){apartmentPhase=phase;apartmentTime=performance.now()}

function apartmentDraw(now){
 const elapsed=now-apartmentTime;
 if(apartmentPhase==='fade'&&elapsed>=4600){
  apartmentSet('bed');
  say(apartmentBed,()=>apartmentSet('panKitchen'));
 }else if(apartmentPhase==='panKitchen'&&elapsed>=2600){
  apartmentSet('kitchen');
  say(apartmentObservers,()=>apartmentSet('whiteout'));
 }

 const pan=apartmentPhase==='panKitchen'?ease(elapsed/2600):apartmentPhase==='kitchen'||apartmentPhase==='whiteout'?1:0;
 const iw=apartmentMap.naturalWidth,ih=apartmentMap.naturalHeight;
 zoom=Math.max(Math.min(canvas.width/610,canvas.height/510),canvas.width/iw,canvas.height/ih);
 camX=eiffelCameraOffset(315+(635-315)*pan,canvas.width/zoom,iw);
 camY=eiffelCameraOffset(900+(500-900)*pan,canvas.height/zoom,ih);
 ctx.setTransform(zoom,0,0,zoom,-camX*zoom,-camY*zoom);
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(apartmentMap,0,0);
 if(pan>0){
  const frame=Math.floor(now/260);
  const southSprites={
   C:storyImgs.C[frame%storyImgs.C.length],
   J:riseSprites[riseSprites.length-1],
   V:storyImgs.V[frame%storyImgs.V.length]
  };
  ctx.save();
  ctx.globalAlpha=.48*pan;
  for(const [key,image] of Object.entries(southSprites)){
   const actor=apartmentActors[key];
   const width=actor.h*image.width/image.height;
   ctx.drawImage(image,actor.x-width/2,actor.y-actor.h,width,actor.h);
  }
  ctx.restore();
 }
 drawDialogue(now);
 if(apartmentPhase==='whiteout'){
  const actor=apartmentActors.J;
  drawWhiteout(elapsed,(actor.x-camX)*zoom,(actor.y-actor.h*.5-camY)*zoom);
 }
 if(apartmentPhase==='fade'){
  ctx.save();
  ctx.setTransform(1,0,0,1,0,0);
  ctx.globalAlpha=1-ease(elapsed/4000);
  ctx.fillStyle='#fff';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.restore();
 }
}


const portoMap=new Image();
portoMap.src='./assets/images/porto-santo-stefano.png';
const pisaMap=new Image();
pisaMap.src='./assets/images/pisa.png';
const catMeetingMap=new Image();
catMeetingMap.src='./assets/images/meeting-the-cats.png';
const florenceMap=new Image();
florenceMap.src='./assets/images/florence.png';
let memoryPhase='fade',memoryTime=0;
let florencePart=0;
const memoryWideActors={
 C:{x:316,y:783,h:104},
 J:{x:452,y:780,h:222},
 V:{x:590,y:791,h:91}
};
let memoryActors=memoryWideActors;
const portoDialogue=[
 ['V','Is that you?'],
 ['J','Yeah. That’s Porto Santo Stefano.'],
 ['C','Why are your arms out like that?'],
 ['J','I wanted him to see me.'],
 ['C','J, you’re right in front of him.'],
 ['J','I know. I was excited, okay?'],
 ['V','Look at his face. He’s smiling.'],
 ['J','He was trying so hard to look cool against that railing.'],
 ['C','Was it working?'],
 ['J','For about a second. Then he saw me.'],
 ['V','You look happy.'],
 ['J','I was. I’d seen him that morning, too.'],
 ['C','And you still ran at him like that?'],
 ['J','Yeah. I wanted to.']
];

const pisaDialogue=[
 ['C','How long did he make you wait this time?'],
 ['J','He didn’t. I kissed him.'],
 ['V','Just like that?'],
 ['J','He was halfway through telling me something about the tower.'],
 ['C','What was he telling you?'],
 ['J','I have no idea. I wasn’t listening.'],
 ['V','Did he notice?'],
 ['J','Probably. I was looking at his mouth the whole time.'],
 ['C','Did he finish telling you after?'],
 ['J','He tried. He got as far as “Anyway…” and started laughing.'],
 ['V','I like that you can still see his hand on your waist.'],
 ['J','He left it there after we stopped kissing.'],
 ['C','And then what did you do?'],
 ['J','We stood there for a bit.'],
 ['V','Just stood there?'],
 ['J','Yeah. We had nowhere we needed to be.']
];

const catMeetingActors={
 R:{x:933,headY:151},
 Jpast:{x:1087,headY:289}
};
const catMeetingDialogue=[
 ['Jpast','Is it okay if I get a little closer?'],
 ['R','Yeah. That’s C, the white one.'],
 ['R','And the one pretending she hasn’t noticed you is V.'],
 ['Jpast','Hi, C. Hi, V.'],
 ['R','You picked a good time to meet them. They’re both in a good mood when they’re eating.'],
 ['Jpast','I don’t think either of them has looked at me yet.'],
 ['R','C looked when you said his name.'],
 ['Jpast','He moved one ear.'],
 ['R','That counts.'],
 ['Jpast','What about V?'],
 ['R','Give her a minute. She likes to come over when you’re looking somewhere else.'],
 ['Jpast','Okay. I can be very interested in this floor.'],
 ['R','What do you think of it so far?'],
 ['Jpast','It’s lovely. A little cold. I’m beginning to wish I’d brought a chair.']
];
const catMeetingObservers=[
 ['V','I wasn’t pretending. I was eating.'],
 ['C','You’d already finished. That was my bowl.'],
 ['V','There was some left.'],
 ['J','So neither of you was shy?'],
 ['C','I was. I could see your hand, so I watched it for a bit.'],
 ['J','I remember. I wasn’t sure if I should move it.'],
 ['C','I’m glad you didn’t.'],
 ['V','You know what I remember? You said our names again when you left.'],
 ['J','Did I?'],
 ['V','Yeah. Riccardo was holding the door open and you came back to say goodbye.'],
 ['J','I remember that. I’d just learned your names.'],
 ['J','I wanted to use them again.'],
 ['C','You said mine first.'],
 ['V','You were closer to the door.'],
 ['J','I was hoping I’d see both of you again.'],
 ['C','We’d have been here.'],
 ['J','I know. That was a nice thing to know.']
];

const florencePastActors={
 R:{x:1150,headY:519},
 Jpast:{x:1270,headY:535}
};
const florenceObservers={
 C:{...memoryWideActors.C,x:747,y:832},
 J:{...memoryWideActors.J,x:873,y:828},
 V:{...memoryWideActors.V,x:997,y:837}
};
const florenceDialogue=[
 [
  ['Jpast','Look up there. Can you see that little window?'],
  ['R','Yeah. You know, I’ve never noticed it before.'],
  ['Jpast','Really?'],
  ['R','I always look at the whole dome. You made me look for one little window.'],
  ['Jpast','In Korea it’ll be the other way around.'],
  ['R','You think I’ll start pointing at random things?'],
  ['Jpast','Yeah. And I’ll say, “Yes, Riccardo, that’s a bus stop.”'],
  ['R','It might be a very nice bus stop.'],
  ['Jpast','Then we’ll stop and look at it.'],
  ['R','Can I pick where we go at least once?'],
  ['Jpast','Of course.'],
  ['R','Even if I don’t really know where we’re going?'],
  ['Jpast','Especially then. I want to see what you pick.']
 ],[
  ['C','Did you really say that to him?'],
  ['J','Yeah. Why?'],
  ['C','He takes five minutes to choose where to sit. Then he sits in the same spot.'],
  ['V','He knew where to take her in Italy.'],
  ['V','Maybe he wanted to see what it was like to go out without a plan.'],
  ['J','I think I wanted that too. I’d spent the whole trip asking where we were going next.'],
  ['J','I liked the idea that for once we could both say, “I don’t know.”']
 ],[
  ['R','Were you nervous before you came here?'],
  ['Jpast','A little. On the plane I kept thinking about how I’d say hello.'],
  ['R','So how did you say hello?'],
  ['Jpast','I don’t remember. I remember seeing you and forgetting to rehearse it.'],
  ['R','Well, I’ve already started practising. I tried saying “thank you” in Korean this morning.'],
  ['Jpast','I heard you. You were saying it to the toaster.'],
  ['R','The toaster let me finish.'],
  ['Jpast','I would’ve let you finish too.'],
  ['R','Yeah, but you look at me.'],
  ['R','When you look at me like that, I forget words I already know.'],
  ['Jpast','I’ll look away, then. Like I am now.'],
  ['R','You’re looking right at me.'],
  ['Jpast','Yeah. I wanted to see if you could say it anyway.']
 ],[
  ['V','Did he say it?'],
  ['J','Yeah. Really quietly. I answered in Korean and he asked me to say it again.'],
  ['C','Because he didn’t understand?'],
  ['J','He understood. He said, “Say it again. I like how you say it.”'],
  ['V','And what did you do?'],
  ['J','I said it again. Then we stood there for a while. Neither of us was in a hurry anymore.'],
  ['C','Not even to see the bus stop?'],
  ['J','That could wait.']
 ]
];

function canStartPorto(){
 return storyReady&&sprites.east[0].naturalWidth&&portoMap.complete&&portoMap.naturalWidth;
}

function memorySet(phase,now=performance.now()){
 memoryPhase=phase;
 memoryTime=now;
}
function drawSecondMirrorMemory(now){
 const inPisa=sceneState==='pisa';
 const map=inPisa?pisaMap:portoMap;
 const elapsed=now-memoryTime;
 if(memoryPhase==='fade'&&elapsed>=4600){
  memorySet('talk',now);
  say(inPisa?pisaDialogue:portoDialogue,()=>memorySet('whiteout'));
 }
 const iw=map.naturalWidth,ih=map.naturalHeight;
 zoom=Math.max(canvas.width/iw,canvas.height/ih);
 const visibleWidth=canvas.width/zoom,visibleHeight=canvas.height/zoom;
 if(visibleWidth<1300){
  // Keep the pair painted into the map in view, with the trio below and to their left.
  const rightEdge=inPisa?1364:1538;
  const leftLimit=inPisa?1064:1232;
  camX=Math.min(leftLimit,Math.max(0,rightEdge-visibleWidth));
  memoryActors={
   C:{...memoryWideActors.C,x:camX+visibleWidth*.105,y:843},
   J:{...memoryWideActors.J,x:camX+visibleWidth*(inPisa ? .26 : .30),y:842},
   V:{...memoryWideActors.V,x:camX+visibleWidth*(inPisa ? .42 : .495),y:855}
  };
 }else{
  camX=eiffelCameraOffset(iw/2,visibleWidth,iw);
  memoryActors=memoryWideActors;
 }
 camY=eiffelCameraOffset(550,visibleHeight,ih);
 ctx.setTransform(zoom,0,0,zoom,-camX*zoom,-camY*zoom);
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(map,0,0);

 drawMemoryObservers();
 drawDialogue(now);
 if(memoryPhase==='whiteout'){
  const actor=memoryActors.J;
  drawWhiteout(elapsed,(actor.x-camX)*zoom,(actor.y-actor.h*.5-camY)*zoom);
 }
 if(memoryPhase==='fade')fadeMemoryIn(elapsed);
}

function drawMemoryObservers(opacity=1){
 const rightSprites={C:storyImgs.Cwest[0],J:sprites.east[0],V:storyImgs.Vwest[0]};
 ctx.save();
 ctx.globalAlpha=.48*opacity;
 for(const [key,image] of Object.entries(rightSprites)){
  const actor=memoryActors[key];
  const width=actor.h*image.width/image.height;
  if(key==='J'){
   ctx.drawImage(image,actor.x-width/2,actor.y-actor.h,width,actor.h);
  }else{
   ctx.save();
   ctx.translate(actor.x,0);
   ctx.scale(-1,1);
   ctx.drawImage(image,-width/2,actor.y-actor.h,width,actor.h);
   ctx.restore();
  }
 }
 ctx.restore();
}

function fadeMemoryIn(elapsed){
  ctx.save();
  ctx.setTransform(1,0,0,1,0,0);
  ctx.globalAlpha=1-ease(elapsed/4000);
  ctx.fillStyle='#fff';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.restore();
}

function drawCatMeeting(now){
 const elapsed=now-memoryTime;
 if(memoryPhase==='fade'&&elapsed>=4600){
  memorySet('panIntroductions',now);
 }else if(memoryPhase==='panIntroductions'&&elapsed>=1400){
  memorySet('introductions',now);
  say(catMeetingDialogue,()=>memorySet('panObservers'));
 }else if(memoryPhase==='panObservers'&&elapsed>=2400){
  memorySet('observers',now);
  say(catMeetingObservers,()=>memorySet('whiteout'));
 }
 const phaseElapsed=now-memoryTime;
 const observerPan=memoryPhase==='panObservers'?ease(phaseElapsed/2400):memoryPhase==='observers'||memoryPhase==='whiteout'?1:0;
 const introPan=memoryPhase==='fade'?0:memoryPhase==='panIntroductions'?ease(phaseElapsed/1400):1;
 const iw=catMeetingMap.naturalWidth,ih=catMeetingMap.naturalHeight;
 zoom=Math.max(canvas.width/iw,canvas.height/ih);
 const visibleWidth=canvas.width/zoom,visibleHeight=canvas.height/zoom;
 const focusX=1361+(1020-1361)*introPan+(530-1020)*observerPan;
 camX=eiffelCameraOffset(focusX,visibleWidth,iw);
 camY=eiffelCameraOffset(390+(491-390)*observerPan,visibleHeight,ih);
 memoryActors={
  C:{...memoryWideActors.C,x:415,y:725},
  J:{...memoryWideActors.J,x:530,y:722},
  V:{...memoryWideActors.V,x:646,y:736}
 };
 ctx.setTransform(zoom,0,0,zoom,-camX*zoom,-camY*zoom);
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(catMeetingMap,0,0);
 if(observerPan>0)drawMemoryObservers(observerPan);
 drawDialogue(now);
 if(memoryPhase==='fade')fadeMemoryIn(elapsed);
 if(memoryPhase==='whiteout'){
  const actor=memoryActors.J;
  drawWhiteout(elapsed,(actor.x-camX)*zoom,(actor.y-actor.h*.5-camY)*zoom);
 }
}

function beginFlorenceDialogue(now){
 memorySet('talk',now);
 say(florenceDialogue[florencePart],()=>{
  if(florencePart===florenceDialogue.length-1){
   memorySet('whiteout');
  }else{
   florencePart++;
   memorySet('panFlorence');
  }
 });
}

function drawFlorence(now){
 const elapsed=now-memoryTime;
 if((memoryPhase==='fade'&&elapsed>=4600)||(memoryPhase==='panFlorence'&&elapsed>=2100)){
  beginFlorenceDialogue(now);
 }
 const observing=florencePart%2===1;
 const pan=memoryPhase==='panFlorence'?ease(elapsed/2100):1;
 const observerFocus=observing?pan:1-pan;
 const iw=florenceMap.naturalWidth,ih=florenceMap.naturalHeight;
 zoom=Math.max(canvas.width/iw,canvas.height/ih);
 camX=eiffelCameraOffset(1225+(873-1225)*observerFocus,canvas.width/zoom,iw);
 camY=eiffelCameraOffset(540,canvas.height/zoom,ih);
 memoryActors=florenceObservers;
 ctx.setTransform(zoom,0,0,zoom,-camX*zoom,-camY*zoom);
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(florenceMap,0,0);
 drawMemoryObservers();
 drawDialogue(now);
 if(memoryPhase==='fade')fadeMemoryIn(elapsed);
 if(memoryPhase==='whiteout'){
  const actor=florenceObservers.J;
  drawWhiteout(elapsed,(actor.x-camX)*zoom,(actor.y-actor.h*.5-camY)*zoom);
 }
}


const koreaRoomMap=new Image();
koreaRoomMap.src='./assets/images/blue-wall-apartment.png';
const koreaCatBacks=new Image();
koreaCatBacks.src='./assets/images/cats-back-sheet.png';
const koreaRiccardoEast=new Image();
koreaRiccardoEast.src='./assets/images/r-east.png';
const koreaRiccardoFrame=[142,112,609,1509];
const koreaRoomActors={
 R:{x:490,y:838,h:221},
 Jpast:{x:622,y:838,h:209},
 C:{x:465,y:1059,h:82},
 J:{x:540,y:1035,h:186},
 V:{x:618,y:1068,h:72}
};
const koreaJobActors={
 ...koreaRoomActors,
 R:{...koreaRoomActors.R,x:koreaRoomActors.Jpast.x},
 Jpast:{...koreaRoomActors.Jpast,x:koreaRoomActors.R.x}
};
function currentKoreaActors(){
 return koreaPictures[sceneState]?.actors??(sceneState==='koreaJob'?koreaJobActors:koreaRoomActors);
}
const koreaCatFrames={C:[344,10,400,706],V:[1436,10,389,706]};
const koreaRoomDialogue=[
 [
  ['Jpast','Did you open your email again?'],
  ['R','Just to check that the application went through.'],
  ['Jpast','It went through twenty minutes ago.'],
  ['R','I know. In Italy I could say, “I’ll look for work when I get there.”'],
  ['R','Now I’m here. Tomorrow I’ll wake up and actually have to do it.'],
  ['Jpast','You did it today. You sent the first one.']
 ],[
  ['C','Did he think they’d answer in twenty minutes?'],
  ['J','No. I think it felt strange that all he could do was wait.'],
  ['J','He’d done so much just to get here.'],
  ['V','And how did you feel?'],
  ['J','I was happy he was there.'],
  ['J','I was scared he’d regret moving before he’d even had time to settle in.']
 ],[
  ['R','What if it takes longer than I thought?'],
  ['Jpast','How long did you think it would take?'],
  ['R','In my head, I’d already found a job. That part was easy.'],
  ['Jpast','And did you speak Korean in your head too?'],
  ['R','Perfectly. Even on the phone.'],
  ['Jpast','Tomorrow, if you want, we can look at the listings you’re having trouble reading.'],
  ['R','Yeah. That would help.'],
  ['Jpast','Good. You can close your email for tonight.'],
  ['R','I already closed it.'],
  ['Jpast','Riccardo, I can see it.']
 ]
];
const koreaJobDialogue=[
 [
  ['R','J. Come here for a second.'],
  ['Jpast','What is it?'],
  ['R','The owner texted me.'],
  ['Jpast','Can you read it to me?'],
  ['R','«Ciao Riccardo, ci ha fatto piacere conoscerti.»'],
  ['R','«Vorremmo che iniziassi a lavorare con noi. Da quando saresti disponibile?»'],
  ['Jpast','What does it mean?'],
  ['R','She says it was nice meeting me. She wants me to work with them, and she’s asking when I can start.']
 ],[
  ['V','Why is he holding his phone so tight?'],
  ['J','He translated it for me twice.'],
  ['J','He kept looking down at the screen, like the words might change.'],
  ['C','But the message was in Italian.'],
  ['J','I know. He just couldn’t believe it yet.']
 ],[
  ['Jpast','They want you, Riccardo. What are you going to tell her?'],
  ['R','I haven’t even started typing.'],
  ['Jpast','When can you start?'],
  ['R','Tomorrow. Or whenever she wants. Does “tomorrow” sound desperate?'],
  ['Jpast','Tell her you’re available right away.'],
  ['R','Okay.'],
  ['Jpast','Why did you put your phone down?'],
  ['R','Because I want to hug you first. I got a job, J.'],
  ['Jpast','Come here, then.']
 ]
];
let koreaRoomPart=0;
function canStartKoreaRoom(){
 return storyReady&&sprites.north[0].naturalWidth&&sprites.west[0].naturalWidth&&
  koreaRoomMap.naturalWidth&&koreaCatBacks.naturalWidth&&koreaRiccardoEast.naturalWidth;
}

function drawKoreaObservers(actors=koreaRoomActors,direction='north'){
 const image=sprites[direction][0],j=actors.J;
 const width=j.h*image.width/image.height;
 ctx.save();
 ctx.globalAlpha=.48;
 ctx.drawImage(image,j.x-width/2,j.y-j.h,width,j.h);
 for(const [who,[sx,sy,sw,sh]] of Object.entries(koreaCatFrames)){
  const cat=actors[who];
  if(direction==='south'){
   const front=storyImgs[who][0];
   const catWidth=cat.h*front.width/front.height;
   ctx.drawImage(front,cat.x-catWidth/2,cat.y-cat.h,catWidth,cat.h);
  }else{
   const catWidth=cat.h*sw/sh;
   ctx.drawImage(koreaCatBacks,sx,sy,sw,sh,cat.x-catWidth/2,cat.y-cat.h,catWidth,cat.h);
  }
 }
 ctx.restore();
}

function drawKoreaRoom(now){
 const foundWork=sceneState==='koreaJob';
 const lines=foundWork?koreaJobDialogue:koreaRoomDialogue;
 const elapsed=now-memoryTime;
 if((memoryPhase==='fade'&&elapsed>=4600)||(memoryPhase==='panKorea'&&elapsed>=2000)){
  memorySet('talk',now);
  say(lines[koreaRoomPart],()=>{
   if(koreaRoomPart===lines.length-1){
    memorySet('whiteout');
   }else{
    koreaRoomPart++;
    memorySet('panKorea');
   }
  });
 }
 const pan=memoryPhase==='panKorea'?ease(elapsed/2000):1;
 const observerFocus=koreaRoomPart===1?pan:koreaRoomPart===2?1-pan:0;
 const iw=koreaRoomMap.naturalWidth,ih=koreaRoomMap.naturalHeight;
 const roomZoom=Math.min(canvas.width/550,canvas.height/630);
 zoom=Math.max(roomZoom,canvas.width/iw,canvas.height/ih);
 camX=eiffelCameraOffset(543,canvas.width/zoom,iw);
 camY=eiffelCameraOffset(664+(904-664)*observerFocus,canvas.height/zoom,ih);
 ctx.setTransform(zoom,0,0,zoom,-camX*zoom,-camY*zoom);
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(koreaRoomMap,0,0);
 const r=koreaRoomActors.R,j=koreaRoomActors.Jpast,ji=sprites.west[0];
 const [sx,sy,sw,sh]=koreaRiccardoFrame;
 const rw=r.h*sw/sh,jw=j.h*ji.width/ji.height;
 ctx.save();
 if(foundWork){
  ctx.translate(r.x+j.x,0);
  ctx.scale(-1,1);
 }
 ctx.drawImage(koreaRiccardoEast,sx,sy,sw,sh,r.x-rw/2,r.y-r.h,rw,r.h);
 ctx.drawImage(ji,j.x-jw/2,j.y-j.h,jw,j.h);
 ctx.restore();
 drawKoreaObservers();
 drawDialogue(now);
 if(memoryPhase==='fade')fadeMemoryIn(elapsed);
 if(memoryPhase==='whiteout'){
  drawWhiteout(elapsed,((r.x+j.x)/2-camX)*zoom,((r.y+j.y)/2-r.h/2-camY)*zoom);
 }
}


const koreaTerraceMap=new Image();
koreaTerraceMap.src='./assets/images/terrace-moving-in.png';
const koreaArgumentMap=new Image();
koreaArgumentMap.src='./assets/images/first-argument.png';
const koreaTerraceActors={
 ...koreaRoomActors,
 R:{x:502,headY:98,y:268},
 Jpast:{x:621,headY:106,y:268},
 C:{x:459,y:908,h:82},
 J:{x:539,y:885,h:186},
 V:{x:617,y:912,h:72}
};
const koreaArgumentActors={
 ...koreaRoomActors,
 R:{x:609,headY:465,y:705},
 Jpast:{x:708,headY:247,y:470},
 C:{x:465,y:966,h:82},
 J:{x:540,y:938,h:186},
 V:{x:618,y:972,h:72}
};
const koreaTerraceDialogue=[
 [
  ['Jpast','From out here it almost looks like we’ve finished moving.'],
  ['R','That’s because all the boxes are behind us.'],
  ['Jpast','Exactly. Look out there.'],
  ['R','Look inside for a second. C’s on the bed.'],
  ['Jpast','And V?'],
  ['R','She’s circling that box you wouldn’t throw out.'],
  ['Jpast','I knew someone would find a use for it.']
 ],[
  ['C','I was on the bed because it was the only thing that already smelled like you.'],
  ['V','I wanted somewhere nobody would try to pick me up. The box was perfect.'],
  ['J','I thought you’d never come out.'],
  ['V','I came out when you started talking outside. You couldn’t see me from there.'],
  ['J','And here I thought I had to help you settle in.'],
  ['V','You did. You stopped looking for me for five minutes.']
 ],[
  ['R','It still feels strange to see them here.'],
  ['R','For months, when I saw C and V on video from Italy, I’d look at what was behind them too.'],
  ['R','Everything was still where it used to be.'],
  ['Jpast','I’d always try to tell if they recognised your voice.'],
  ['R','C turned around. V just kept eating.'],
  ['Jpast','V recognised you. She kept eating anyway.'],
  ['R','Now I can go inside and actually call her.'],
  ['Jpast','Yeah. And if she ignores you, you can go and get her yourself.'],
  ['R','It still feels a bit unreal. The job, this place, both of them here.'],
  ['Jpast','Me too. This morning I nearly asked when they were coming.'],
  ['Jpast','Then C walked right over my feet.'],
  ['R','Want to go in and unpack something?'],
  ['Jpast','In five minutes. I want to spend some of our first evening out here.']
 ]
];
const koreaArgumentDialogue=[
 [
  ['Jpast','No. Let me finish. That’s the third time you’ve interrupted me.'],
  ['R','I just wanted to explain why—'],
  ['Jpast','And that’s four.'],
  ['R','…Okay.'],
  ['Jpast','I know why you did it. You’ve been telling me since I walked in.'],
  ['Jpast','Do you even know why I’m this angry?'],
  ['R','Yeah. I fucked up.'],
  ['Jpast','Then stop calling it “no big deal” every time it comes up. It hurt me.']
 ],[
  ['C','Do you want us to stop watching?'],
  ['J','No. I want to hear whether I finish what I was saying.'],
  ['V','Do you remember what you wanted to tell him?'],
  ['J','Yeah. I remember how many times I thought “forget it” before I said it.']
 ],[
  ['R','You’re right. I messed up and then spent ten minutes defending myself.'],
  ['R','I’m asking you to forgive me.'],
  ['Jpast','And if I tell you I can’t forgive you right now, then what? Do you say sorry again?'],
  ['R','No.'],
  ['Jpast','That’s what you’re doing. You’re waiting for me to say “it’s okay” so we can go to bed.'],
  ['Jpast','I don’t want to go to bed pretending it’s okay.'],
  ['R','You’re right. I wanted the argument to be over. That’s all I was waiting for.'],
  ['Jpast','And I’m still waiting for you to ask me something.'],
  ['Jpast','Even just “how did you feel?” Did it occur to you to ask?'],
  ['R','No. I should’ve asked as soon as I saw you.'],
  ['Jpast','I’m not telling you what you should’ve done.'],
  ['Jpast','I’m telling you I’m still here, right in front of you.']
 ],[
  ['V','Do you want me to ask how you felt now?'],
  ['J','No. Right now I’m glad you asked me that much.'],
  ['C','Okay. We’ll stay here.']
 ],[
  ['R','How did you feel?'],
  ['Jpast','Alone. You were right there with me and I felt alone.'],
  ['Jpast','That’s why I’m so fucking angry.'],
  ['R','…Can I stay here while you tell me about it?'],
  ['Jpast','Yeah. But give me time to be angry too.']
 ]
];

const koreaSuppliesMap=new Image();
koreaSuppliesMap.src='./assets/images/emergency-supplies.png';
const koreaSuppliesDialogue=[
 [
  ['Jpast','Why did you put the flashlight at the bottom of the bag?'],
  ['R','Because it fit.'],
  ['Jpast','And if the power goes out, how are you going to find it?'],
  ['R','With the flashlight on my phone.'],
  ['Jpast','Your phone’s at three percent.'],
  ['R','All right. Which pocket do you want the flashlight in?'],
  ['Jpast','The front one. And put the power bank next to it once it’s charged.'],
  ['R','I’m learning a lot about how I live today.'],
  ['Jpast','I know. That’s why I’m making a list.'],
  ['R','Are we packing all of these bars?'],
  ['Jpast','Some of them. If you eat one, tell me and we’ll buy another.'],
  ['R','What if I already ate one?'],
  ['Jpast','Why do you think I started counting?']
 ],[
  ['C','The place with the blue wall. Is that the old apartment?'],
  ['J','Yeah. You two were at the house with the terrace.'],
  ['V','Did you really think something was going to happen?'],
  ['J','I kept wondering what we’d do if it did. So I got the bag out.'],
  ['J','He saw me and started bringing things over.'],
  ['V','Look at R. He’s counting those bars for the third time.'],
  ['C','Because J keeps talking to him.'],
  ['J','The first time was an accident. The second time I did it on purpose.']
 ],[
  ['R','Six. Wait, did I count the one you’re holding?'],
  ['Jpast','Leave that one out. We can share it.'],
  ['R','Five, then. Should I put another one in?'],
  ['Jpast','Five’s enough. We’ve got flashlights and snacks… We could pretend we’re camping.'],
  ['R','Without war I hope.'],
  ['Jpast','That would be the ideal camping trip, yes.'],
  ['R','Where are we pitching the tent?'],
  ['Jpast','Between the couch and the blue wall.'],
  ['R','I can’t even lie down there.'],
  ['Jpast','You can sleep outside. Someone has to guard the supplies.'],
  ['R','You opened the supplies five minutes ago.'],
  ['Jpast','Yeah. Want some?']
 ],[
  ['V','Did that make you feel any better?'],
  ['J','He made me laugh. We finished packing and left the bag by the door.'],
  ['J','It was the first time I’d managed to sit down all evening.'],
  ['C','With the supplies?'],
  ['J','With the bar I’d already opened. I left him two pieces.'],
  ['V','You left him two little squares?'],
  ['J','I said I’d share. I never said half.']
 ]
];
const koreaCroissantMap=new Image();
koreaCroissantMap.src='./assets/images/croissant-call.png';
const koreaGamesMap=new Image();
koreaGamesMap.src='./assets/images/making-games.png';

const koreaCroissantDialogue=[
 [
  ['Jpast','Hello? Aren’t you at work?'],
  ['R','Yeah. I’ve got two minutes. Guess what I made.'],
  ['Jpast','Did you finally make yourself something to eat?'],
  ['R','Almost. I made croissants.'],
  ['Jpast','You made them?'],
  ['R','Yeah. French croissants, with all the layers. I even did the folds with the butter.'],
  ['Jpast','Then why do you sound so surprised?'],
  ['R','They were in the oven five minutes ago. I had no idea how they’d turn out.'],
  ['R','I cut one open. You can see all the layers inside.'],
  ['Jpast','And how was it?'],
  ['R','I only tried a corner. I put one aside for you. I’ll bring it home when I get off work.'],
  ['Jpast','What does mine look like?'],
  ['R','It’s a little crooked. One side came out really golden, though.'],
  ['Jpast','Put it in the bag with the good side up. That’ll buy you at least two seconds.']
 ],[
  ['C','Is that why you kept looking at the door that evening?'],
  ['J','I’d almost forgotten. You got up whenever you heard someone on the stairs.'],
  ['C','Because you got up.'],
  ['V','I remember the bag rustling. R had barely opened the door and C was already staring at his hand.'],
  ['C','I wanted to know what was in it.'],
  ['V','You watched him the whole time he was taking his shoes off.'],
  ['C','He kept it up high. He didn’t even let me sniff it.'],
  ['J','I asked to see it as soon as he got in. I wanted to know how crooked it was.'],
  ['V','Wait, why’s he talking so quietly now?'],
  ['J','I wondered that too. I thought the owner had walked in. He was about to ask me something.']
 ],[
  ['R','When you try it, tell me if it’s actually good, okay?'],
  ['Jpast','Why would I lie to you about a croissant?'],
  ['R','Because I just told you about folding butter like I’d won something.'],
  ['Jpast','Fine. If it’s bad, I’ll tell it.'],
  ['R','Tell who?'],
  ['Jpast','The croissant. I’ll break it to you gently later.'],
  ['R','Thanks. Very kind of you.'],
  ['Jpast','What time do you finish?'],
  ['R','In about an hour if we close on time. I’ll text you when I leave.'],
  ['Jpast','I’ll be here. When you get back, give me a second to taste it before you ask how it is.'],
  ['R','How long do you need?'],
  ['Jpast','At least one bite, R.'],
  ['R','Okay. See you at home.'],
  ['Jpast','See you. And hey, R?'],
  ['R','Yeah?'],
  ['Jpast','You did well. I can hear it in your voice.']
 ],[
  ['V','How was it in the end?'],
  ['J','Good. He asked me right after the first bite. I waved at him to wait because my mouth was full.'],
  ['C','And after the second?'],
  ['J','I took a third.'],
  ['V','Did you at least answer when you finished it?'],
  ['J','I asked him when he’d make them again.'],
  ['C','What did he say?'],
  ['J','He smiled. Then he brushed a crumb off my sleeve. That was all that was left.']
 ]
];

const koreaGamesDialogue=[
 [
  ['Jpast','R, can you try my puzzle for a second?'],
  ['R','Coming. I’m trying to figure out why this door only opens from one side.'],
  ['Jpast','Which side?'],
  ['R','The side you can’t get to.'],
  ['Jpast','Leave it closed and come look. I changed how the blocks disappear.'],
  ['R','What do I do?'],
  ['Jpast','Pick a piece from the bottom and put it on the grid.'],
  ['Jpast','Fill a row or a column and the blocks disappear. You get points for clearing them.'],
  ['R','So I put this here, finish the row and get all that space back?'],
  ['Jpast','Try it.'],
  ['R','Oh, nice. Wait, can I use another piece before the long one?'],
  ['Jpast','Yeah. You can choose the order.'],
  ['R','Then I’ll put this one in the corner first.'],
  ['Jpast','I would’ve put the long one there.'],
  ['R','Do you want me to try it, or do you want to play with my hands?'],
  ['Jpast','You try.'],
  ['R','You can take your hand off the trackpad, then.']
 ],[
  ['C','You two hardly ever got up from that table.'],
  ['J','We got up to feed you.'],
  ['C','Exactly. When I stood in front of the bowl.'],
  ['V','I stayed under the table. R forgot I was there and jumped every time I brushed his ankle.'],
  ['J','One night he pulled his stool back so fast he scared himself more than he scared you.'],
  ['V','I stayed where I was. It was nice there.'],
  ['J','We kept saying “five more minutes.” Then one of us would look up and a whole hour had gone by.']
 ],[
  ['R','Wait, did I get points for both?'],
  ['Jpast','Yeah. You cleared a row and a column at the same time.'],
  ['R','I saw a bunch of blocks disappear, but I heard the same sound as before.'],
  ['R','I thought I’d only cleared the row.'],
  ['Jpast','I could play two sounds in a row.'],
  ['R','Make the second one a little higher. Like the game noticed you did something clever.'],
  ['Jpast','Did you do it on purpose?'],
  ['R','Of course.'],
  ['Jpast','Come on.'],
  ['R','The row, yes. The column just happened.'],
  ['Jpast','Then the second sound can tell you when you got lucky, too.'],
  ['R','Fair. Want to see my door now?'],
  ['Jpast','Yes. I’ve been looking at that hallway for half an hour. I want to see what’s behind it.'],
  ['R','The problem is there’s nothing behind it yet.'],
  ['Jpast','That’s why your character doesn’t want to go in.'],
  ['R','I’ll have a room for you tomorrow.'],
  ['Jpast','And I’ll let you hear the new sound. I want to see if you can do that move again.'],
  ['R','Can I sit where you’re sitting?'],
  ['Jpast','Why?'],
  ['R','I want to keep my hand on the trackpad while you play. I think it helps.']
 ],[
  ['V','You liked sitting there with him, didn’t you?'],
  ['J','Yeah. Some nights I finished first. I’d close the laptop and stay in my seat.'],
  ['C','Were you waiting for him to finish?'],
  ['J','At first, yeah. Then he’d notice how late it was and turn his tablet off. We’d just sit there talking.'],
  ['V','About what?'],
  ['J','What we’d eat the next day. Who’d left the terrace door open.'],
  ['J','Usually by then we’d forgotten we were meant to go to bed.'],
  ['C','I fell asleep on your stool once.'],
  ['J','I remember. R switched off the light and told me to leave you there.'],
  ['J','In the morning you were still on my stool.'],
  ['C','It was nice there.'],
  ['J','Yeah. It was.']
 ]
];

const koreaDepartureMap=new Image();
koreaDepartureMap.src='./assets/images/departure.png';
const koreaDepartureEmptyMap=new Image();
koreaDepartureEmptyMap.src='./assets/images/departure-empty.png';
const koreaDepartureDialogue=[
 [
  [
   "R",
   "You’ve already brought the bags down?"
  ],
  [
   "Jpast",
   "You can see them."
  ],
  [
   "R",
   "Yeah, I see them. I’m trying to figure out if you’ve already decided."
  ],
  [
   "Jpast",
   "I’ve decided I’m leaving tonight."
  ],
  [
   "R",
   "Because of what we said?"
  ],
  [
   "Jpast",
   "Because of the way we said it. And because we end up here every time."
  ],
  [
   "R",
   "Every time? We were fine an hour ago."
  ],
  [
   "Jpast",
   "You were fine. I was trying to find the right time to talk to you."
  ],
  [
   "R",
   "And when you did, you told me I always do this. What was I supposed to say?"
  ],
  [
   "Jpast",
   "You could’ve asked me what hurt."
  ],
  [
   "R",
   "I did ask!"
  ],
  [
   "Jpast",
   "You asked what I was so upset about. You’d already decided how upset I was allowed to be."
  ],
  [
   "R",
   "Why do you talk to me like you already know everything I’m thinking?"
  ],
  [
   "Jpast",
   "Because the second I try to tell you what I’m thinking, you cut me off!"
  ]
 ],
 [
  [
   "C",
   "I remember when you raised your voice. I was on the bed."
  ],
  [
   "C",
   "I lifted my head because I thought you were calling me."
  ],
  [
   "J",
   "I thought I’d only yelled at the end. I started earlier."
  ],
  [
   "V",
   "Would you like us to be quiet for a while?"
  ],
  [
   "J",
   "Yeah. Stay here, though."
  ]
 ],
 [
  [
   "R",
   "Okay. Go ahead. I’m listening."
  ],
  [
   "Jpast",
   "With that look on your face?"
  ],
  [
   "R",
   "What look am I supposed to have? You’ve got two bags at your feet. I’m scared, J."
  ],
  [
   "Jpast",
   "So am I! I’ve spent an hour scared that I’ll say one more word and you’ll hear something else."
  ],
  [
   "R",
   "Then explain it to me!"
  ],
  [
   "Jpast",
   "I did. Then I said it more calmly. Then I said sorry for the way I’d said it."
  ],
  [
   "Jpast",
   "And by then all we were talking about was how I said it!"
  ],
  [
   "R",
   "Because the way you talk to me hurts me too!"
  ],
  [
   "Jpast",
   "I know."
  ],
  [
   "R",
   "No, you don’t. You said I was just waiting for my turn to defend myself."
  ],
  [
   "R",
   "I was trying to answer without making you even angrier."
  ],
  [
   "Jpast",
   "And meanwhile I was talking to myself."
  ],
  [
   "R",
   "And I was already wrong before I even opened my mouth."
  ],
  [
   "Jpast",
   "Do you realise how small it was when we started?"
  ],
  [
   "R",
   "Yeah. That’s why I don’t understand how we ended up at the door."
  ],
  [
   "Jpast",
   "Neither do I. At some point I stopped hoping you’d understand me."
  ],
  [
   "Jpast",
   "I just wanted you to hug me."
  ],
  [
   "R",
   "I didn’t realise. I was still thinking about how to tell you why I was angry."
  ]
 ],
 [
  [
   "C",
   "I stopped hearing you after that. I thought you’d gone to bed."
  ],
  [
   "J",
   "No. We were still there, facing each other."
  ],
  [
   "V",
   "What were you waiting for?"
  ],
  [
   "J",
   "For one of us to say something without starting it all over again."
  ]
 ],
 [
  [
   "R",
   "Sit down for a minute. We can just be quiet."
  ],
  [
   "Jpast",
   "You’re saying that now because I’m leaving."
  ],
  [
   "R",
   "Yeah. A minute ago I thought we’d have all night to sort it out."
  ],
  [
   "Jpast",
   "I’ve been thinking “we’ll understand each other next time” for a while now."
  ],
  [
   "Jpast",
   "And when next time comes, I’m already scared to say anything."
  ],
  [
   "R",
   "Can’t we talk about it again tomorrow?"
  ],
  [
   "Jpast",
   "I’m leaving tonight, R. That’s the only thing I can tell you for sure."
  ],
  [
   "R",
   "Wait. Just a second. I didn’t want it to end like this."
  ],
  [
   "Jpast",
   "Neither did I."
  ],
  [
   "R",
   "Then we can still—"
  ],
  [
   "Jpast",
   "Enough."
  ]
 ],
 [
  [
   "C",
   "Is that when I heard the lock beep?"
  ],
  [
   "J",
   "Yeah. I stood outside for a moment. One of the bags was slipping, so I put it down."
  ],
  [
   "V",
   "Did you think about going back in?"
  ],
  [
   "J",
   "Yeah. I still knew the code. I even raised my hand to enter it."
  ],
  [
   "J",
   "Then I heard his voice in my head, like we were still fighting."
  ],
  [
   "C",
   "I was still on the bed."
  ],
  [
   "J",
   "I know. For a second I hoped you’d come to the door."
  ],
  [
   "J",
   "Then I remembered I’d have to walk away in front of you too."
  ],
  [
   "V",
   "When you said you wanted a hug, did you want him to come closer?"
  ],
  [
   "J",
   "I don’t know about that moment. Earlier, yes. Long before I brought the bags down."
  ],
  [
   "C",
   "It hurts to see him there on his own."
  ],
  [
   "V",
   "Do you want to leave?"
  ],
  [
   "J",
   "In a moment. Will you stay close?"
  ],
  [
   "C",
   "I’m here."
  ],
  [
   "V",
   "Me too."
  ]
 ]
];
const koreaPictures={
 koreaTerrace:{map:koreaTerraceMap,actors:koreaTerraceActors,lines:koreaTerraceDialogue,
  focusY:310,observerY:800,viewHeight:730},
 koreaArgument:{map:koreaArgumentMap,actors:koreaArgumentActors,lines:koreaArgumentDialogue,
  focusY:430,observerY:822,viewHeight:680},
 koreaSupplies:{map:koreaSuppliesMap,lines:koreaSuppliesDialogue,next:"koreaCroissant",focusY:480,observerY:816,viewHeight:730,
  actors:{
   Jpast:{x:440,headY:424,y:665},
   R:{x:640,headY:442,y:673},
   C:{x:467,y:950,h:82},
   J:{x:548,y:922,h:186},
   V:{x:625,y:953,h:72}
  }},
 koreaCroissant:{map:koreaCroissantMap,lines:koreaCroissantDialogue,next:'koreaGames',
  focusY:460,observerY:825,viewHeight:730,
  actors:{
   Jpast:{x:568,headY:330,y:572},
   R:{x:541,headY:392,y:572},
   C:{x:462,y:932,h:82},
   J:{x:542,y:905,h:186},
   V:{x:619,y:935,h:72}
  }},
 koreaGames:{map:koreaGamesMap,lines:koreaGamesDialogue,next:'koreaDeparture',
  focusY:450,observerY:825,viewHeight:730,
  actors:{
   Jpast:{x:449,headY:330,y:557},
   R:{x:666,headY:336,y:560},
   C:{x:462,y:932,h:82},
   J:{x:542,y:905,h:186},
   V:{x:619,y:935,h:72}
  }},
 koreaDeparture:{map:koreaDepartureMap,lines:koreaDepartureDialogue,focusY:1000,observerY:762,viewHeight:690,observerDirection:'south',
  departure:{beforePart:5,emptyMap:koreaDepartureEmptyMap,patch:[489,1107,89,188]},
  actors:{
   Jpast:{x:534,headY:1116,y:1290},
   R:{x:535,headY:925,y:1087},
   C:{x:469,y:836,h:82},
   J:{x:547,y:821,h:186},
   V:{x:625,y:841,h:72}
  }}
};
function canStartSupplies(){
 return storyReady&&sprites.north[0].naturalWidth&&koreaCatBacks.naturalWidth&&koreaSuppliesMap.naturalWidth;
}

function startKoreaPicture(scene,now){
 sceneState=scene;
 koreaRoomPart=0;
 memorySet('fade',now);
}

function drawKoreaPicture(now){
 const picture=koreaPictures[sceneState];
 const {map,actors,lines,departure}=picture;
 const elapsed=now-memoryTime;
 if(memoryPhase==='departureFade'&&elapsed>=2800){
  memorySet('departureHold',now);
 }else if(memoryPhase==='departureHold'&&elapsed>=1700){
  koreaRoomPart++;
  memorySet('panKoreaPicture',now);
 }else if(memoryPhase==='fade'&&elapsed>=4600){
  memorySet('koreaPictureOpening',now);
 }else if((memoryPhase==='koreaPictureOpening'&&elapsed>=1700)||(memoryPhase==='panKoreaPicture'&&elapsed>=2000)){
  memorySet('talk',now);
  say(lines[koreaRoomPart],()=>{
   if(koreaRoomPart===lines.length-1){
    memorySet('whiteout');
   }else if(koreaRoomPart+1===departure?.beforePart){
    memorySet('departureFade');
   }else{
    koreaRoomPart++;
    memorySet('panKoreaPicture');
   }
  });
 }
 const phaseElapsed=now-memoryTime;
 const opening=memoryPhase==='fade'?0:memoryPhase==='koreaPictureOpening'?ease(phaseElapsed/1700):1;
 const pan=memoryPhase==='panKoreaPicture'?ease(phaseElapsed/2000):1;
 const observerFocus=koreaRoomPart%2===1?pan:1-pan;
 const iw=map.naturalWidth,ih=map.naturalHeight;
 const coverZoom=Math.max(canvas.width/iw,canvas.height/ih);
 const closeZoom=Math.max(coverZoom,Math.min(canvas.width/556,canvas.height/picture.viewHeight));
 zoom=coverZoom+(closeZoom-coverZoom)*opening;
 const focusY=picture.focusY+(picture.observerY-picture.focusY)*observerFocus;
 const viewWidth=canvas.width/zoom,viewHeight=canvas.height/zoom;
 camX=eiffelCameraOffset(iw/2,viewWidth,iw);
 camY=eiffelCameraOffset(focusY,viewHeight,ih);
 ctx.setTransform(1,0,0,1,0,0);
 ctx.fillStyle='#1d1c27';
 ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.setTransform(zoom,0,0,zoom,-camX*zoom,-camY*zoom);
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(map,0,0);
 const leaving=memoryPhase==='departureFade'||memoryPhase==='departureHold';
 if(departure&&(leaving||koreaRoomPart>=departure.beforePart)){
  const [x,y,w,h]=departure.patch;
  ctx.save();
  ctx.globalAlpha=memoryPhase==='departureFade'?ease(phaseElapsed/2800):1;
  ctx.drawImage(departure.emptyMap,x,y,w,h,x,y,w,h);
  ctx.restore();
 }
 drawKoreaObservers(actors,picture.observerDirection);
 drawDialogue(now);
 if(memoryPhase==='fade')fadeMemoryIn(phaseElapsed);
 if(memoryPhase==='whiteout'){
  drawWhiteout(phaseElapsed,(iw/2-camX)*zoom,(focusY-camY)*zoom);
 }
}

const futureDarkDialogue=[
 [
  "C",
  "J?"
 ],
 [
  "J",
  "I’m here."
 ],
 [
  "V",
  "I can hear you both. Can either of you see anything?"
 ],
 [
  "C",
  "I turned around. It’s dark behind us too."
 ],
 [
  "J",
  "Give it a second. Maybe our eyes need to adjust."
 ],
 [
  "C",
  "It’s still completely dark."
 ],
 [
  "V",
  "There was always something in the other mirrors. A door, a voice… something to start with."
 ],
 [
  "J",
  "That night in the doorway was the last time I saw R."
 ],
 [
  "J",
  "What else could it possibly show us?"
 ]
];
const futureLightDialogue=[
 [
  "C",
  "Was that light there before?"
 ],
 [
  "J",
  "No. I can see it now."
 ],
 [
  "V",
  "Does it remind you of anything? Even just a place?"
 ],
 [
  "J",
  "No. From here it’s just a little dot."
 ],
 [
  "C",
  "In the other mirrors you always knew what came next, even when you wouldn’t tell us."
 ],
 [
  "J",
  "Because I’d already been there."
 ],
 [
  "V",
  "And when you look at that light, do you know what’s waiting for you?"
 ],
 [
  "J",
  "No."
 ],
 [
  "C",
  "Maybe the mirror brought us as far as it could."
 ],
 [
  "V",
  "Yeah. As far as your memories go."
 ],
 [
  "J",
  "And then?"
 ],
 [
  "V",
  "Then comes whatever you still have to live through."
 ],
 [
  "C",
  "J… I think that’s your future."
 ],
 [
  "J",
  "My future? But it’s all dark."
 ],
 [
  "V",
  "Of course it is. None of it’s been written yet."
 ],
 [
  "J",
  "How am I supposed to know which way to go?"
 ],
 [
  "V",
  "For now, go toward the light. When you can see a little more, you can choose your next step."
 ],
 [
  "C",
  "Make a path that makes you happy. It’s okay if it takes a while to figure out what that is."
 ],
 [
  "J",
  "Will you come with me?"
 ],
 [
  "V",
  "We’re staying here, J."
 ],
 [
  "J",
  "I don’t like saying goodbye in the dark. I wish I could see you one more time."
 ],
 [
  "C",
  "I’m right here, one step away. On the same side as before."
 ],
 [
  "J",
  "On my left?"
 ],
 [
  "C",
  "Yeah."
 ],
 [
  "J",
  "And you, V?"
 ],
 [
  "V",
  "On the other side. I can hear you just fine."
 ],
 [
  "J",
  "I love you. Both of you."
 ],
 [
  "C",
  "I love you too. Even when you made me get off the bed."
 ],
 [
  "J",
  "You always climbed back up."
 ],
 [
  "C",
  "As soon as you fell asleep."
 ],
 [
  "V",
  "I love you too, J. Go on. We’ll listen until we can’t hear you anymore."
 ],
 [
  "J",
  "Okay. I’m taking the first step."
 ]
];

const endingVideo=document.getElementById('endingVideo');
const playEnding=document.getElementById('playEnding');
const endingCard=new Image();
endingCard.src='./assets/images/the-end.png';
endingVideo.src='./assets/video/j-wakes-up.mp4';
const futureSteps=new Audio('./assets/audio/footsteps.wav');

function beginFutureWalk(){
 sceneState='futureWalk';
 sceneTime=performance.now();
 futureSteps.currentTime=0;
 futureSteps.play().catch(()=>{});
}

function playEndingVideo(){
 playEnding.style.display='none';
 endingVideo.style.opacity='0';
 endingVideo.style.visibility='hidden';
 endingVideo.style.display='block';
 endingVideo.play().catch(()=>{
  if(sceneState!=='endingVideo')return;
  endingVideo.style.display='none';
  playEnding.style.display='block';
 });
}
playEnding.onclick=playEndingVideo;
endingVideo.addEventListener('playing',()=>{
 if(sceneState==='endingVideo')endingVideo.style.visibility='visible';
});
endingVideo.addEventListener('ended',()=>{
 if(sceneState!=='endingVideo')return;
 sceneState='endingBlack';
 sceneTime=performance.now();
 drawFuture(sceneTime);
 endingVideo.style.display='none';
});

function drawFutureCaption(now){
 if(!dialog||now<dialog.start)return;
 const [speaker,line]=dialog.lines[dialog.index];
 const dpr=devicePixelRatio||1;
 const width=canvas.width/dpr;
 const height=canvas.height/dpr;
 ctx.save();
 ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.font='18px Georgia, serif';
 ctx.textAlign='center';
 ctx.fillStyle='#fff';
 const maxWidth=Math.min(500,width-44);
 const rows=[];
 let row='';
 for(const word of line.split(' ')){
  const next=row?row+' '+word:word;
  if(row&&ctx.measureText(next).width>maxWidth){
   rows.push(row);
   row=word;
  }else row=next;
 }
 rows.push(row);
 const y=Math.min(height*.75,height-25-rows.length*24);
 ctx.fillText(speaker,width/2,y);
 let remaining=Math.floor((now-dialog.start)/27);
 for(const [index,text] of rows.entries()){
  if(remaining<=0)break;
  ctx.fillText(text.slice(0,remaining),width/2,y+28+index*24);
  remaining-=text.length+1;
 }
 ctx.restore();
}

function drawFuture(now){
 const elapsed=now-sceneTime;
 const width=canvas.width,height=canvas.height;
 const x=width*.5,y=height*.36;
 ctx.setTransform(1,0,0,1,0,0);
 ctx.fillStyle=sceneState==='endingVideo'?'#fff':'#000';
 ctx.fillRect(0,0,width,height);
 if(sceneState==='endingVideo'){
  endingVideo.style.opacity=String(ease(endingVideo.currentTime/1.8));
 }else if(sceneState==='endingBlack'){
  const cardElapsed=elapsed-3000;
  if(cardElapsed>=3900){
   saveCompletedMirrors(mirrorGlass.length);
   sceneState='endingDone';
  }else if(cardElapsed>=0&&endingCard.naturalWidth){
   const scale=Math.min(width/endingCard.naturalWidth,height/endingCard.naturalHeight);
   const cardWidth=endingCard.naturalWidth*scale,cardHeight=endingCard.naturalHeight*scale;
   ctx.save();
   ctx.globalAlpha=ease(cardElapsed/900)*(1-ease((cardElapsed-3000)/900));
   ctx.drawImage(endingCard,(width-cardWidth)/2,(height-cardHeight)/2,cardWidth,cardHeight);
   ctx.restore();
  }
 }else if(sceneState==='futureFade'){
  fadeMemoryIn(elapsed);
  if(elapsed>=4600){
   sceneState='futureDarkTalk';
   say(futureDarkDialogue,()=>{
    sceneState='futureReveal';
    sceneTime=performance.now();
   });
  }
 }else if(sceneState==='futureReveal'||sceneState==='futureLightTalk'){
  ctx.save();
  ctx.globalAlpha=sceneState==='futureReveal'?ease(elapsed/1200):1;
  const range=Math.max(8,Math.min(width,height)*.018);
  const light=ctx.createRadialGradient(x,y,0,x,y,range);
  light.addColorStop(0,'#fff');
  light.addColorStop(.18,'rgba(255,255,255,.9)');
  light.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=light;
  ctx.fillRect(x-range,y-range,2*range,2*range);
  ctx.restore();
  if(sceneState==='futureReveal'&&elapsed>=1700){
   sceneState='futureLightTalk';
   say(futureLightDialogue,beginFutureWalk);
  }
 }else if(sceneState==='futureWalk'){
  drawWhiteout(Math.max(0,elapsed-350),x,y);
  if(elapsed<4150){
   ctx.save();
   const progress=ease(elapsed/4200);
   for(let i=0;i<9;i++){
    const angle=i*Math.PI*2/9+i*.37;
    const r=(6+i*3)+Math.min(width,height)*progress*(.12+i*.03);
    const px=x+Math.cos(angle)*r,py=y+Math.sin(angle)*r;
    ctx.globalAlpha=.22+.48*Math.pow(Math.sin(now/235+i),2);
    ctx.fillStyle='#fff';
    ctx.fillRect(px-1,py-4,2,8);
    ctx.fillRect(px-4,py-1,8,2);
   }
   ctx.restore();
  }
  if(elapsed>=4700){
   sceneState='endingVideo';
   playEndingVideo();
  }
 }
 drawFutureCaption(now);
}

const homePanel=document.getElementById('homePanel');
const homeContinue=document.getElementById('homeContinue');
const homeNewGame=document.getElementById('homeNewGame');
const entryFade=document.getElementById('entryFade');
const homeFadeDuration=600;
const otherMemoryStates=new Set(['porto','pisa','catsHome','florence','koreaRoom','koreaJob']);

function makeRoomTrack(source,level){
 const audio=new Audio(source);
 audio.loop=true;
 audio.preload='auto';
 audio.volume=0;
 return {audio,level,gain:0,pending:false,blocked:false};
}

const menuMusic=makeRoomTrack('./assets/audio/dream-culture.mp3',.38);
const hallMusic=makeRoomTrack('./assets/audio/almost-in-f.mp3',.56);

const memoryMusic=makeRoomTrack('./assets/audio/reawakening.mp3',.45);
const roomTracks=[menuMusic,hallMusic,memoryMusic];

function currentRoomTrack(){
 if(homeActive)return menuMusic;
 if(sceneState.toLowerCase().endsWith('whiteout')||sceneState.startsWith('future')||
    sceneState.startsWith('ending'))return null;
 if(parisActive||bistroActive||eiffelActive||apartmentActive||
    otherMemoryStates.has(sceneState)||Object.hasOwn(koreaPictures,sceneState))return memoryMusic;
 return hallMusic;
}

function playRoomTrack(track){
 if(!track||!track.audio.paused||track.pending||track.blocked)return;
 track.pending=true;
 track.audio.play().catch(()=>{
  track.blocked=true;
 }).finally(()=>{
  track.pending=false;
 });
}

function retryRoomTrack(){
 for(const track of roomTracks)track.blocked=false;
 playRoomTrack(currentRoomTrack());
}

addEventListener('click',retryRoomTrack,true);
addEventListener('keydown',retryRoomTrack,true);

function updateRoomMusic(dt){
 const current=currentRoomTrack();
 for(const track of roomTracks){
  const level=track===memoryMusic&&sceneState==='koreaDeparture' ? .27 : track.level;
  const target=track===current?level:0;
  const {audio}=track;
  if(target)playRoomTrack(track);
  const change=track.level*dt;
  const gain=Math.max(track.gain-change,Math.min(target,track.gain+change));
  if(gain!==track.gain){
   track.gain=gain;
   audio.volume=gain;
  }
  if(!target&&track.gain===0&&!audio.paused)audio.pause();
 }
}

const memorySaveKey='room_of_memories_completed';
const legacyMemorySaveKey='room_of_memories_checkpoint';
let homeActive=true;
let entryTransition=null;
let testRun=false;
let savedMirrors=readCompletedMirrors();

function readCompletedMirrors(){
 try{
  const completed=Number(localStorage.getItem(memorySaveKey));
  if(Number.isInteger(completed)&&completed>0&&completed<=mirrorGlass.length)return completed;
  // An old checkpoint recorded the next mirror, rather than the number completed.
  const legacy=Number(localStorage.getItem(legacyMemorySaveKey));
  return Number.isInteger(legacy)&&legacy>=2&&legacy<=5?legacy-1:0;
 }catch{
  return 0;
 }
}

function saveCompletedMirrors(completed){
 if(testRun||completed<=savedMirrors)return;
 try{
  localStorage.setItem(memorySaveKey,String(completed));
  savedMirrors=completed;
 }catch{
  // The game can still be played when this browser does not allow local saves.
 }
}

function canContinue(){
 if(!savedMirrors)return false;
 if(savedMirrors===mirrorGlass.length)return Boolean(endingCard.naturalWidth);
 return Boolean(canTestMirrorRoom()&&storyReady);
}

function beginHomeExit(revealDuration,onEnter){
 if(!homeActive||entryTransition)return;
 retryRoomTrack();
 entryTransition={onEnter,revealDuration,exitStarted:performance.now(),revealStarted:null};
 entryFade.style.opacity='1';
 entryFade.hidden=false;
}

function updateHomeExit(now){
 if(!entryTransition)return;
 const transition=entryTransition;
 if(homeActive){
  const progress=(now-transition.exitStarted)/homeFadeDuration;
  homePanel.style.opacity=String(1-ease(progress));
  if(progress>=1){
   homeActive=false;
   homePanel.hidden=true;
   transition.revealStarted=now;
   transition.onEnter?.(now);
  }
 }else{
  const progress=(now-transition.revealStarted)/transition.revealDuration;
  entryFade.style.opacity=String(1-ease(progress));
  if(progress>=1){
   entryFade.hidden=true;
   entryTransition=null;
  }
 }
}

homeContinue.disabled=!canContinue();
homeNewGame.onclick=()=>beginHomeExit(3600);

homeContinue.onclick=()=>{
 if(!canContinue())return;
 beginHomeExit(950,now=>{
  if(savedMirrors===mirrorGlass.length){
   completedMirrors=savedMirrors;
   sceneState='endingBlack';
   sceneTime=now;
   sceneBusy=true;
   document.getElementById('mirrorTests').style.display='none';
  }else{
   returnToMirrors(now,mirrorReturnPhases[savedMirrors]);
  }
 });
};

const testSecondMirrorButton=document.getElementById('testSecondMirror');
const testThirdMirrorButton=document.getElementById('testThirdMirror');
const testFourthMirrorButton=document.getElementById('testFourthMirror');
const testFifthMirrorButton=document.getElementById('testFifthMirror');
function canStartEiffel(){
 return storyReady&&riseReady&&sprites.west[0].naturalWidth&&eiffelMap.complete&&eiffelMap.naturalWidth;
}
function canTestMirrorRoom(){
 return riseReady&&bg.complete&&bg.naturalWidth;
}
function canTestSecondMirror(){
 return canTestMirrorRoom()&&canStartPorto();
}
function canTestThirdMirror(){
 return canTestMirrorRoom()&&canStartKoreaRoom();
}
function canTestFourthMirror(){
 return canTestMirrorRoom()&&canStartSupplies();
}
function canTestFifthMirror(){
 return canTestMirrorRoom()&&storyReady&&sprites.north[0].naturalWidth;
}
function startMirrorTest(phase,completedCount){
 testRun=true;
 dialog=null;
 parisActive=false;
 bistroActive=false;
 eiffelActive=false;
 returnToMirrors(performance.now(),phase);
 completedMirrors=completedCount;
 document.getElementById('toolbar').style.display='none';
 document.getElementById('help').style.display='none';
}
testSecondMirrorButton.onclick=()=>{
 if(canTestSecondMirror())startMirrorTest('mirrorPan',1);
};
testThirdMirrorButton.onclick=()=>{
 if(!canTestThirdMirror())return;
 startMirrorTest('thirdMirrorReady',2);
 activeMirror=thirdMirror;
 mirrorLit=true;
 sceneBusy=false;
 Object.assign(player,{x:663*MAP_SCALE,y:253*MAP_SCALE,dir:'east'});
 Object.assign(cats.C,{x:616*MAP_SCALE,y:280*MAP_SCALE,dir:'south'});
 Object.assign(cats.V,{x:570*MAP_SCALE,y:279*MAP_SCALE,dir:'south'});
};

testFourthMirrorButton.onclick=()=>{
 if(!canTestFourthMirror())return;
 startMirrorTest('fourthMirrorReady',3);
 activeMirror=fourthMirror;
 mirrorLit=true;
 sceneBusy=false;
 Object.assign(player,{x:834*MAP_SCALE,y:293*MAP_SCALE,dir:'east'});
 Object.assign(cats.C,{x:787*MAP_SCALE,y:320*MAP_SCALE,dir:'south'});
 Object.assign(cats.V,{x:741*MAP_SCALE,y:319*MAP_SCALE,dir:'south'});
};

testFifthMirrorButton.onclick=()=>{
 if(!canTestFifthMirror())return;
 startMirrorTest('finalMirrorReady',4);
 activeMirror=finalMirror;
 mirrorLit=true;
 sceneBusy=false;
 Object.assign(player,{y:396*MAP_SCALE,dir:'north'});
};

let last=performance.now();function tick(now){const seconds=(now-last)/1000;let dt=Math.min(seconds,.05);last=now;
updateHomeExit(now);
updateRoomMusic(seconds);
if(homeActive){
 homeContinue.disabled=!canContinue();
 requestAnimationFrame(tick);
 return;
}
if(testSecondMirrorButton.disabled&&canTestSecondMirror())testSecondMirrorButton.disabled=false;
if(testThirdMirrorButton.disabled&&canTestThirdMirror())testThirdMirrorButton.disabled=false;
if(testFourthMirrorButton.disabled&&canTestFourthMirror())testFourthMirrorButton.disabled=false;
if(testFifthMirrorButton.disabled&&canTestFifthMirror())testFifthMirrorButton.disabled=false;
if(sceneState==='secondWhiteout'&&now-whiteStart>=5000&&canStartPorto()){
 sceneState='porto';
 memorySet('fade',now);
}
if(sceneState==='porto'&&memoryPhase==='whiteout'&&now-memoryTime>=5000&&pisaMap.complete&&pisaMap.naturalWidth){
 sceneState='pisa';
 memorySet('fade',now);
}
if(sceneState==='pisa'&&memoryPhase==='whiteout'&&now-memoryTime>=5000&&catMeetingMap.complete&&catMeetingMap.naturalWidth){
 sceneState='catsHome';
 memorySet('fade',now);
}
if(sceneState==='catsHome'&&memoryPhase==='whiteout'&&now-memoryTime>=5000&&florenceMap.complete&&florenceMap.naturalWidth){
 sceneState='florence';
 florencePart=0;
 memorySet('fade',now);
}
if(sceneState==='florence'&&memoryPhase==='whiteout'&&now-memoryTime>=5000&&bg.complete&&bg.naturalWidth){
 returnToMirrors(now,'afterItalyFade');
}
if(sceneState==='thirdWhiteout'&&now-whiteStart>=5000&&canStartKoreaRoom()){
 sceneState='koreaRoom';
 koreaRoomPart=0;
 memorySet('fade',now);
}
if(memoryPhase==='whiteout'&&now-memoryTime>=5000){
 if(sceneState==='koreaRoom')startKoreaPicture('koreaJob',now);
 else if(sceneState==='koreaJob'&&koreaTerraceMap.naturalWidth)startKoreaPicture('koreaTerrace',now);
 else if(sceneState==='koreaTerrace'&&koreaArgumentMap.naturalWidth)startKoreaPicture('koreaArgument',now);
 else if(sceneState==='koreaArgument'&&bg.naturalWidth)returnToMirrors(now,'afterKoreaFade');
 else if(sceneState==='koreaDeparture'&&bg.naturalWidth)returnToMirrors(now,'afterDepartureFade');
 else{
  const nextScene=koreaPictures[sceneState]?.next;
  const nextPicture=koreaPictures[nextScene];
  if(nextPicture?.map.naturalWidth&&(!nextPicture.departure||nextPicture.departure.emptyMap.naturalWidth)){
   startKoreaPicture(nextScene,now);
  }
 }
}
if(sceneState==='fourthWhiteout'&&now-whiteStart>=5000&&canStartSupplies()){
 startKoreaPicture('koreaSupplies',now);
}
if(sceneState==='fifthWhiteout'&&now-whiteStart>=5000){
 sceneState='futureFade';
 sceneTime=now;
}
if(sceneState.startsWith('future')||sceneState==='endingVideo'||sceneState==='endingBlack'||sceneState==='endingDone'){
 drawFuture(now);
 requestAnimationFrame(tick);
 return;
}
if(Object.hasOwn(koreaPictures,sceneState)){drawKoreaPicture(now);requestAnimationFrame(tick);return}
if(sceneState==='koreaRoom'||sceneState==='koreaJob'){drawKoreaRoom(now);requestAnimationFrame(tick);return}
if(sceneState==='florence'){drawFlorence(now);requestAnimationFrame(tick);return}
if(sceneState==='catsHome'){drawCatMeeting(now);requestAnimationFrame(tick);return}
if(sceneState==='porto'||sceneState==='pisa'){drawSecondMirrorMemory(now);requestAnimationFrame(tick);return}
if(sceneState==='whiteout'&&now-whiteStart>=5000&&parisReady){sceneState='paris';parisActive=true;parisSet('fade')}if(parisActive&&parisPhase==='whiteout'&&now-parisPhaseTime>=5000&&bistroMap.complete&&bistroMap.naturalWidth){
 bistroActive=true;
 parisActive=false;
 bistroSet('fade');
}
if(bistroActive&&bistroPhase==='whiteout'&&now-bistroTime>=5000&&canStartEiffel()){
 bistroActive=false;
 eiffelActive=true;
 eiffelSet('fade');
}
if(eiffelActive&&eiffelPhase==='whiteout'&&now-eiffelTime>=5000&&apartmentMap.complete&&apartmentMap.naturalWidth){
 eiffelActive=false;
 apartmentActive=true;
 apartmentSet('fade');
}
if(apartmentActive&&apartmentPhase==='whiteout'&&now-apartmentTime>=5000&&bg.complete&&bg.naturalWidth) returnToMirrors(now);
if(apartmentActive){apartmentDraw(now);requestAnimationFrame(tick);return}
if(eiffelActive){eiffelDraw(now);requestAnimationFrame(tick);return}
if(bistroActive){bistroDraw(now);requestAnimationFrame(tick);return}
if(parisActive){parisDraw(now);requestAnimationFrame(tick);return}
if(introDone&&!sceneBusy&&!dialog&&!editing&&player.walking&&player.target){
  const t=player.target, step=190*dt, eps=0.5;
  // Movimento JRPG a quattro direzioni: prima verticale, poi orizzontale.
  let axis=Math.abs(t.y-player.y)>eps?'y':(Math.abs(t.x-player.x)>eps?'x':null);
  if(!axis){player.walking=false;player.target=null}
  else {
    let delta=axis==='y'?t.y-player.y:t.x-player.x;
    let amount=Math.sign(delta)*Math.min(Math.abs(delta),step);
    let nx=player.x+(axis==='x'?amount:0),ny=player.y+(axis==='y'?amount:0);
    player.dir=axis==='x'?(amount>0?'east':'west'):(amount>0?'south':'north');
    if(allowed(nx,ny)){player.x=nx;player.y=ny;player.phase+=dt*6.66}
    else{player.walking=false;player.target=null}
  }
}

if(riseReady&&storyReady&&!introDone&&!dialog){introClock+=dt*1000;if(!wake1&&introClock>=5200){introClock=5200;wake1=true;say([['J','Where the hell am I?']]);}else if(!wake2&&introClock>=8000){introClock=8000;wake2=true;say([['J','I was sleeping... This must be a dream.']]);}}const elapsed=introClock;if(!introDone){if(elapsed>=introTotal){introDone=true;zoom=normalZoom;player.dir='south';document.getElementById('toolbar').style.display='flex';document.getElementById('help').style.display='block'}else{if(elapsed>5200&&elapsed<8000){let sequence=['west','east','west','east','south'];player.dir=sequence[Math.min(4,Math.floor((elapsed-5200)/600))]}else player.dir='south';if(elapsed>=8000){let p=Math.min(1,(elapsed-8000)/3200);p=p*p*(3-2*p);zoom=normalZoom*(2.15-1.15*p)}else zoom=normalZoom*2.15}}
updateStory(now);
const timing=activeMirrorTiming();
let cameraMix=sceneState==='mirrorPan'?ease((now-sceneTime)/timing.pan):sceneState==='mirrorHold'?1:sceneState==='mirrorReturn'?1-ease((now-sceneTime)/timing.return):0;
let focusX=player.x+(activeMirror.x-player.x)*cameraMix,focusY=player.y+(activeMirror.y-player.y)*cameraMix;
camX=Math.max(0,Math.min(Math.max(0,W-canvas.width/zoom),focusX-canvas.width/zoom/2));camY=Math.max(0,Math.min(Math.max(0,H-canvas.height/zoom),focusY-canvas.height/zoom/2));ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.setTransform(zoom,0,0,zoom,-camX*zoom,-camY*zoom);if(bg.complete&&bg.naturalWidth){ctx.drawImage(bg,0,0,W,H);drawCompletedMirrors();}
if(mirrorLit){const light=activeMirror===finalMirror&&sceneState==='mirrorHold'?ease((now-sceneTime)/finalMirrorTiming.glow):1;ctx.save();ctx.globalAlpha=light;ctx.globalCompositeOperation='screen';const pulse=.65+.2*Math.sin(now/450);ctx.translate(activeMirror.x,activeMirror.y);ctx.scale(.58,1);const g=ctx.createRadialGradient(0,0,3,0,0,90);g.addColorStop(0,'rgba(255,253,224,'+pulse+')');g.addColorStop(.5,'rgba(255,211,100,.32)');g.addColorStop(1,'rgba(255,211,100,0)');ctx.fillStyle=g;ctx.fillRect(-90,-90,180,180);ctx.restore();ctx.save();for(let i=0;i<8;i++){const a=now/1700+i*Math.PI/4,r=28+9*Math.sin(now/700+i);const x=activeMirror.x+Math.cos(a)*r,y=activeMirror.y+Math.sin(a)*r*1.6;ctx.globalAlpha=light*(.35+.45*Math.pow(Math.sin(now/500+i),2));ctx.fillStyle='#fff4b5';ctx.fillRect(x-1.5,y-5,3,10);ctx.fillRect(x-5,y-1.5,10,3)}ctx.restore();}
// Draw behind-player overlays before the sprite, foreground overlays after it.
zones.filter(z=>z.type==='depth'&&z.depth<=0).forEach(overlay);drawActors(now);zones.filter(z=>z.type==='depth'&&z.depth>0).forEach(overlay);
if(editing){poly(floor,'#a4e8ff13','#91d6ff77');zones.forEach((z,i)=>{poly(z.points,z.type==='collision'?'#ff365044':'#3488ff33',z.type==='collision'?'#ff456e':'#6bb8ff');ctx.fillStyle='#fff';ctx.font='20px system-ui';ctx.fillText((i+1)+': '+(z.type==='collision'?'C':'P'+z.depth),z.points[0][0]+5,z.points[0][1]-7)});if(draft.length){ctx.strokeStyle='#ffff88';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(...draft[0]);for(let p of draft.slice(1))ctx.lineTo(...p);ctx.stroke();for(let p of draft){ctx.fillStyle='#ffff88';ctx.beginPath();ctx.arc(...p,6,0,Math.PI*2);ctx.fill()}}}
document.getElementById('help').style.display=introDone&&!sceneBusy&&!dialog&&!editing?'block':'none';drawDialogue(now);if(sceneState==='whiteout'||sceneState==='secondWhiteout'||sceneState==='thirdWhiteout'||sceneState==='fourthWhiteout'||sceneState==='fifthWhiteout'){
  drawWhiteout(now-whiteStart,(activeMirror.x-camX)*zoom,(activeMirror.y-camY)*zoom);
  if(now-whiteStart>=4000)document.getElementById('toolbar').style.display='none';
 }
 if(sceneState==='roomFade'||sceneState==='afterItalyFade'||sceneState==='afterKoreaFade'||sceneState==='afterDepartureFade'){
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  ctx.globalAlpha=1-ease((now-sceneTime)/4000);
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore();
 }
 requestAnimationFrame(tick)}document.getElementById('toolbar').style.display='none';document.getElementById('help').style.display='none';requestAnimationFrame(tick);
