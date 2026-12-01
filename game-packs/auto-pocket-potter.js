/* Pocket Potter — shape a clay profile one wheel-thrown band at a time. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Potter','puzzle','🏺','Shape a tiny clay vessel by matching five bands to the pottery card.','Tap a band on the clay vessel to select it. Use WIDEN or NARROW to adjust its width, then tap FIRE to compare the profile. Finish three vessels; three mismatched firings end the workshop.'],
 api=>{
  const{base,R,O,T,L}=api.art;
  const profiles=[[2,4,3,2,1],[1,3,4,2,3],[3,2,4,3,1]];
  const names=['MORNING CUP','RAIN JAR','MOON VASE'];
  function begin(s){s.widths=[1,1,1,1,1];s.selected=0;s.note='Shape the silhouette, then fire it.';}
  function fresh(s){s.stage=0;s.mistakes=0;begin(s);}
  function adjust(delta){const s=api.state;if(s.ended)return;s.widths[s.selected]=Math.max(1,Math.min(4,s.widths[s.selected]+delta));s.note='Band '+(s.selected+1)+' adjusted.';api.addScore(1);api.beep(420+s.widths[s.selected]*45);}
  function fire(){const s=api.state;if(s.ended)return;const target=profiles[s.stage];if(s.widths.every((w,i)=>w===target[i])){api.addScore(15);if(s.stage===2){api.finish(true,'Three vessels match their cards. The kiln is yours.');return;}s.stage++;begin(s);s.note='New card. Shape the next vessel.';}else{s.mistakes++;s.note='The fired rim does not match. Try again.';api.beep(170);if(s.mistakes>=3)api.finish(false,'Three vessels warped in the kiln. The workshop closes.');}}
  return{
   init(){const s=api.state;s.t=120;fresh(s);api.controls([['− NARROW','narrow'],['＋ WIDEN','widen',true],['🔥 FIRE','fire']]);},
   action(a){if(a==='narrow')adjust(-1);else if(a==='widen')adjust(1);else if(a==='fire')fire();else if(a==='restart')fresh(api.state);},
   tap(x,y){if(x<180||y<137||y>325)return;const row=Math.max(0,Math.min(4,Math.floor((y-137)/38)));api.state.selected=4-row;api.state.note='Selected band '+(api.state.selected+1)+'.';},
   timeout(){api.finish(false,'The kiln cooled before the last vessel was shaped.');},
   draw(){
    const s=api.state,profile=profiles[s.stage];base('#252338');
    for(let i=0;i<18;i++)O((i*71+21)%360,(i*47+11)%115,1.2,'#ffffff25');
    T('POCKET POTTER',180,27,22,'#f2d8ab');T(names[s.stage],180,55,12,'#c9d0df');
    T('CARD',88,104,10,'#d7c18f');T('CLAY',270,104,10,'#d7c18f');
    R(22,121,132,218,'#302f47',14);R(206,121,132,218,'#302f47',14);
    const ys=[153,191,229,267,305];
    for(let row=0;row<5;row++){
     const i=4-row,y=ys[row],targetW=18+profile[i]*18,clayW=18+s.widths[i]*18;
     R(42,y-16,94,32,'#22243a',7);R(224,y-16,94,32,'#22243a',7);
     R(88-targetW/2,y-12,targetW,24,'#e4c992',8);
     R(270-clayW/2,y-12,clayW,24,i===s.selected?'#ed91b0':'#b77889',8);
     if(i===s.selected)R(222,y-17,96,34,'#ffffff12',7);
     T(''+(i+1),34,y,9,'#aeb7cc');T(''+(i+1),216,y,9,'#aeb7cc');
    }
    L(58,326,118,326,'#e5d6b7',2);L(240,326,300,326,'#e5d6b7',2);
    T('WHEEL TURNS '+s.widths.join(' · '),180,366,10,'#c9cad8');
    T('WARPED '+s.mistakes+' / 3',180,389,11,'#f1d392');
    T(s.note,180,420,11,'#e5e4dd');
   }
  };
 });
})();