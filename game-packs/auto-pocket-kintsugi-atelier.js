/* Pocket Kintsugi Atelier — mend three ceramic pieces with the right gold lacquer. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pocket Kintsugi Atelier','puzzle','🏺','Restore three cracked ceramics by matching each seam with the correct gold-lacquer blend.','Choose FINE, BALANCED or RICH lacquer, then tap the numbered crack that needs it. Repair all nine seams before time runs out; three mismatched repairs end the session.'],
 api=>{
  const {base,R,O,L,T}=api.art;
  const blends=[{name:'FINE',color:'#f2d47b'},{name:'BALANCED',color:'#d9a441'},{name:'RICH',color:'#a96b27'}];
  const pieces=[
   {name:'TEACUP',shape:'cup',seams:[[1,0],[3,2],[2,1]]},
   {name:'MOON VASE',shape:'vase',seams:[[2,1],[1,0],[3,2]]},
   {name:'TEA BOWL',shape:'bowl',seams:[[3,2],[2,1],[1,0]]}
  ];
  const seamNames=['RIM','BODY','BASE'];
  function reset(s){s.score=0;s.elapsed=0;s.piece=0;s.step=0;s.blend=0;s.misses=0;s.repairs=[];s.note='Choose a lacquer blend, then repair the highlighted seam.';s.t=105;s.ended=false;}
  function repair(s,index){
   if(s.ended||index<0||index>2)return;
   const target=pieces[s.piece].seams[s.step];
   if(index+1===target[0]&&s.blend===target[1]){
    s.repairs.push({piece:s.piece,seam:index,blend:s.blend});s.step++;s.note='Seam restored · '+s.step+'/3';api.addScore(30);api.beep(520+s.blend*80);
    if(s.step===3){s.piece++;s.step=0;if(s.piece===pieces.length){api.finish(true,'Nine golden seams restored. The ceramics live again.');return;}s.note='Next piece: '+pieces[s.piece].name+'.';}
   }else{
    s.misses++;s.note='Lacquer did not bond · '+s.misses+'/3';api.beep(145);
    if(s.misses>=3)api.finish(false,'Three repairs failed. The fragile ceramics cracked further.');
   }
  }
  return{
   init(){const s=api.state;reset(s);api.controls([['FINE','blend-0',true],['BALANCED','blend-1',true],['RICH','blend-2',true],['SEAM 1','seam-0',true],['SEAM 2','seam-1',true],['SEAM 3','seam-2',true],['RESTART','restart']]);},
   action(name){const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
    if(name.startsWith('blend-')){s.blend=Number(name.slice(6));s.note=blends[s.blend].name+' lacquer selected.';}
    else if(name.startsWith('seam-'))repair(s,Number(name.slice(5)));
   },
   tap(x,y){if(y>=365&&y<430){if(x<120)repair(api.state,0);else if(x<240)repair(api.state,1);else repair(api.state,2);}},
   timeout(){if(!api.state.ended)api.finish(false,'The lacquer set before the final seam was restored.');},
   draw(){
    const s=api.state,p=pieces[Math.min(s.piece,2)],target=p.seams[s.step]||p.seams[2];
    base('#242536');T('POCKET KINTSUGI ATELIER',180,27,18,'#f5d991');T('PIECE '+(s.piece+1)+'/3 · '+p.name,180,54,12,'#c6d8e5');
    R(25,75,310,245,'#34364b',17);
    if(p.shape==='cup'){R(105,128,142,120,'#c9b9a0',10);R(119,142,114,91,'#6b7181',7);O(245,188,31,'#c9b9a0');O(245,188,20,'#34364b');}
    else if(p.shape==='vase'){O(180,206,68,'#c9b9a0');R(145,111,70,105,'#c9b9a0',20);R(154,112,52,18,'#34364b',4);O(180,254,42,'#c9b9a0');}
    else{R(92,158,176,104,'#c9b9a0',28);R(106,170,148,78,'#737789',22);}
    const lines=[[[126,132,160,176],[190,176,216,223],[142,231,179,267]],[[164,126,190,166],[194,174,160,217],[170,230,192,280]],[[118,184,160,202],[175,205,206,187],[150,239,184,257]]];
    const chosen=lines[Math.min(s.piece,2)];
    chosen.forEach((v,i)=>{const done=s.repairs.some(r=>r.piece===s.piece&&r.seam===i);const active=i+1===target[0];L(v[0],v[1],v[2],v[3],done?blends[s.repairs.find(r=>r.piece===s.piece&&r.seam===i).blend].color:active?'#fff0b0':'#8d8290',done?5:active?4:2);});
    T('NEXT: '+seamNames[target[0]-1]+' · '+blends[target[1]].name+' LACQUER',180,301,10,'#ffe6a0');
    R(25,338,310,48,'#414158',10);blends.forEach((b,i)=>{const x=75+i*105;O(x,360,11,b.color);T(b.name,x,382,9,s.blend===i?'#fff3c4':'#cbd5e2');if(s.blend===i)L(x-24,390,x+24,390,'#fff',2);});
    T('REPAIRS '+s.step+'/3 · FAILURES '+s.misses+'/3',180,413,10,'#fff');T(s.note,180,438,9,'#f5d991');
   }
  };
 });})();