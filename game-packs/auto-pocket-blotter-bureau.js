/* Pocket Blotter Bureau — rescue wet letters without smearing the ink. */
(()=>{'use strict';
window.PocketOddities.register(
 ['Pocket Blotter Bureau','reflex','🖋️','Rescue three freshly written letters with careful dabs and a well-wrung blotter.','Press and hold each blue ink blot until its bar fills, then lift. After two dabs, press and hold the blue cloth at the bottom to wring it out. Avoid touching dry paper or holding too long. Three smears end your shift.'],
 api=>{
  const clamp=api.helpers.clamp;
  const letters=[
   {name:'A NOTE TO THE MOON',spots:[[104,158],[256,185],[174,270]]},
   {name:'A POSTCARD HOME',spots:[[252,153],[108,230],[250,296]]},
   {name:'A LETTER UNSENT',spots:[[110,165],[181,238],[252,300]]}
  ];
  let s,hold=null;
  function newPage(){s.spots=letters[s.page].spots.map(([x,y])=>({x,y,done:false,progress:0}));s.note='Two gentle dabs, then wring the cloth.';}
  function stain(message){if(s.ended||!hold||hold.penalized)return;hold.penalized=true;s.smears++;s.note=message;if(s.smears>=3)api.finish(false,'Three ink smears. The letters need a steadier hand.');}
  function init(){s=api.state;s.score=0;s.page=0;s.smears=0;s.absorbency=0;s.note='Press a blue blot until its ring closes.';s.ended=false;hold=null;newPage();}
  function down(x,y){if(s.ended)return;hold=null;if(y>=376&&y<=440&&x>=70&&x<=290){hold={kind:'wring',time:0,penalized:false};return;}const spot=s.spots.findIndex(p=>!p.done&&Math.hypot(x-p.x,y-p.y)<31);if(spot<0){hold={kind:'miss',time:0,penalized:false};stain('Careful — keep the damp cloth on the ink.');return;}if(s.absorbency>=.78){hold={kind:'miss',time:0,penalized:false};stain('The cloth is full. Wring it on the blue strip.');return;}hold={kind:'dab',spot,time:0,penalized:false};s.note='Hold steady. Let the paper drink the ink.';}
  function move(x,y){if(!hold||s.ended)return;if(hold.kind==='dab'){const p=s.spots[hold.spot];if(Math.hypot(x-p.x,y-p.y)>42){stain('A moving dab dragged the ink. Lift between blots.');p.progress=0;hold.kind='miss';}}else if(hold.kind==='wring'&&(y<366||x<60||x>300)){stain('Keep the wringing cloth inside its blue strip.');hold.kind='miss';}}
  function update(dt){if(!hold||s.ended)return;dt=clamp(Number(dt)||0,0,.1);hold.time+=dt;
   if(hold.kind==='wring'){if(hold.time>=.48){s.absorbency=0;s.note='Fresh and dry. Back to the letter.';hold.kind='wrung';}return;}
   if(hold.kind!=='dab')return;const p=s.spots[hold.spot];p.progress=clamp(hold.time/.52,0,1);
   if(!p.done&&hold.time>=.52){p.done=true;s.absorbency=clamp(s.absorbency+.42,0,1);api.addScore(10);api.beep(520+s.page*75);s.note=s.absorbency>=.78?'Two blots done — wring the cloth before the last one.':'A clean lift. One blot at a time.';if(s.spots.every(v=>v.done)){s.page++;if(s.page>=letters.length){api.finish(true,'Three letters, safe and readable. Beautifully done.');return;}s.absorbency=0;newPage();hold.kind='page';}}
   if(p.done&&hold.time>=.88)stain('Too long! You printed the blot into the paper. Lift sooner.');
  }
  function up(){if(hold?.kind==='wring'&&hold.time<.48)s.note='Hold the cloth on the strip a little longer.';if(hold?.kind==='dab'&&hold.time<.52)s.note='That blot is still wet. Try a slower, steadier press.';hold=null;}
  function tap(x,y){down(x,y);if(hold?.kind==='dab')s.note='Press and hold to soak, then lift.';up();}
  function draw(){if(!s)return;const a=api.art,{base,R,O,L,T}=a;base('#233642');R(0,0,360,450,'#233642');T('BLOTTER BUREAU',180,28,18,'#f4e5c8');T('LETTER '+Math.min(s.page+1,3)+' / 3     SMEARS '+s.smears+' / 3',180,52,10,'#b6d2d2');
   R(38,77,284,277,'#e3d0aa',12);R(48,87,264,257,'#f4e8ce',8);T(letters[Math.min(s.page,2)].name,180,111,11,'#576576');
   for(let i=0;i<3;i++){const y=139+i*42;R(75,y,210,2,'#d5c9ae');}
   s.spots.forEach((p,i)=>{if(p.done){O(p.x,p.y,10,'#d8c9a8');T('✓',p.x,p.y+4,11,'#4e887a');}else{O(p.x,p.y,14,'#445fc3');a.S?.(p.x,p.y,19,'#8fa7ed',2);const prog=hold?.kind==='dab'&&hold.spot===i?p.progress:0;if(prog>0){a.S?.(p.x,p.y,22,'#f5d683',3);R(p.x-18,p.y+24,36*prog,3,'#f5d683',2);}else O(p.x,p.y,4,'#d6dcff');}});
   T('DAB',180,332,9,'#6a6a63');R(61,379,238,45,'#3f6f93',10);R(70,386,220,31,'#6498b8',8);T(hold?.kind==='wring'?'WRING…':'WRING THE CLOTH',180,406,11,'#eff2d8');R(66,433,228,7,'#3c5360',3);R(66,433,228*clamp(s.absorbency,0,1),7,s.absorbency>.65?'#e29b6f':'#a6d7c4',3);T(s.note,180,366,9,'#f2e2bd');
  }
  return{init,down,move,up,tap,update,draw};
 });})();
