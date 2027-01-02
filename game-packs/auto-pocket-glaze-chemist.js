/* Pocket Glaze Chemist — formulate three ceramic glazes before the kiln shift ends. */
(()=>{
 'use strict';
 window.PocketOddities.register(
  ['Pocket Glaze Chemist','strategy','🏺','Balance silica, flux, alumina and kiln temperature to reproduce three ceramic glaze cards.','Read the glaze card, cycle each of the four dials, then fire the test tile. Match all four values to complete each glaze. Three failed firings or the 110-second kiln shift ends the workshop.'],
  api=>{
   const {base,R,T}=api.art;
   const recipes=[
    {name:'CELADON GREEN',silica:2,flux:1,alumina:2,temp:2,finish:'Soft jade'},
    {name:'IRON RED',silica:1,flux:3,alumina:1,temp:3,finish:'Deep rust'},
    {name:'ASH WHITE',silica:3,flux:2,alumina:3,temp:1,finish:'Pale satin'}
   ];
   const dials=['silica','flux','alumina','temp'];
   const labels={silica:'SILICA',flux:'FLUX',alumina:'ALUMINA',temp:'KILN TEMP'};
   function reset(s){
    s.order=0;s.mistakes=0;s.elapsed=0;s.t=110;s.score=0;s.ended=false;
    setDials(s);s.note='Match the four values on the glaze card.';
   }
   function setDials(s){for(const d of dials)s[d]=0;}
   function fire(s){
    if(s.ended)return;
    const r=recipes[s.order];
    if(dials.every(d=>s[d]===r[d])){
     api.addScore(20);api.beep(620+s.order*60);s.order++;
     if(s.order===recipes.length){api.finish(true,'Three glaze tests matched. The kiln master approves your work!');return;}
     setDials(s);s.note='Next glaze card: '+recipes[s.order].name+'.';
    }else{
     s.mistakes++;api.beep(170);s.note='The test tile missed its target. Rebalance the dials.';
     if(s.mistakes>=3)api.finish(false,'Three test tiles failed. The glaze workshop is closed.');
    }
   }
   return {
    init(){
     reset(api.state);
     api.controls([
      ['SILICA +','silica',true],['FLUX +','flux',true],
      ['ALUMINA +','alumina',true],['KILN TEMP +','temp',true],
      ['FIRE GLAZE','fire',true]
     ]);
    },
    action(name){
     const s=api.state;if(s.ended)return;
     if(name==='restart'){reset(s);return;}
     if(dials.includes(name)){s[name]=(s[name]+1)%4;s.note=labels[name]+': '+s[name]+' units.';}
     else if(name==='fire')fire(s);
    },
    update(dt){
     const s=api.state;if(s.ended)return;
     s.elapsed+=dt;s.t=Math.max(0,110-s.elapsed);
     if(s.t<=0)api.finish(false,'The kiln shift ended before the glaze tests were complete.');
    },
    timeout(){if(!api.state.ended)api.finish(false,'The kiln shift ended before the glaze tests were complete.');},
    draw(){
     const s=api.state,r=recipes[Math.min(s.order,recipes.length-1)];
     base('#252c35');R(0,0,360,450,'#252c35');
     T('POCKET GLAZE CHEMIST',180,29,19,'#f1d7aa');
     T('KILN WORKSHOP · TEST '+Math.min(s.order+1,3)+' / 3',180,54,10,'#a9d9d1');
     R(22,76,316,91,'#394650',13);
     T('GLAZE CARD',180,96,10,'#a9d9d1');
     T(r.name,180,121,18,'#fff1d6');
     T('TARGET FINISH · '+r.finish,180,148,10,'#e8c58e');
     const rows=dials.map((d,i)=>({d,y:190+i*48}));
     rows.forEach(({d,y})=>{
      R(30,y-16,300,39,'#3b4a53',8);
      T(labels[d],47,y+8,11,'#b9d9d0','left');
      T(String(s[d])+' / 3',302,y+8,14,'#f5d59b','right');
      for(let k=0;k<4;k++)R(177+k*25,y-7,17,17,k<=s[d]?'#d8a96d':'#66747a',5);
     });
     R(28,393,304,35,'#394650',8);
     T('SAVED '+s.score+' / 60   ·   FAILED '+s.mistakes+' / 3',180,416,10,'#fff1d6');
     T(s.note,180,445,9,'#c8d4d5');
    }
   };
  }
 );
})();