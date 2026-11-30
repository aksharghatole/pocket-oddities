/* Small-Island Accord — make five choices to build trust, stores, and calm. */
(()=>{
 'use strict';
 window.PocketOddities.register(
  ['Small-Island Accord','strategy','⚓','Guide two neighboring islands through five hard seasons by balancing trust, supplies, and calm.','Each season presents three ways to respond. Read the changes to TRUST, STORES, and CALM, then tap one choice. Finish with trust at 7, stores at 3, and calm at 6 or higher to secure a lasting accord.'],
  api=>{
   const{base,R,T}=api.art;
   const seasons=[
    {name:'A fleet arrives',choices:[['Share the soup',[2,-1,1]],['Fair barter',[1,1,0]],['Close the gate',[-1,2,-1]]]},
    {name:'A fire crosses the bay',choices:[['Form a bucket line',[1,0,2]],['Save the cistern',[0,1,-1]],['Light a festival',[1,-1,1]]]},
    {name:'The pier breaks',choices:[['Repair it together',[2,-1,2]],['Buy imported timber',[0,-2,1]],['Blame the sailors',[-2,1,-1]]]},
    {name:'The harvest runs short',choices:[['Share rations fairly',[1,1,1]],['Double the catch',[0,2,-1]],['Give away the stores',[2,-2,-2]]]},
    {name:'Ships vanish in fog',choices:[['Sound the harbor bells',[1,0,2]],['Light the headland',[2,-1,1]],['Wait for clear skies',[-1,1,-1]]]}
   ];
   const clamp=n=>Math.max(0,Math.min(10,n));
   function choose(i){
    const s=api.state;if(s.ended)return;
    const [dt,ds,dc]=seasons[s.turn].choices[i][1];
    s.trust=clamp(s.trust+dt);s.stores=clamp(s.stores+ds);s.calm=clamp(s.calm+dc);
    s.turn++;api.addScore(15+Math.max(0,dt+ds+dc)*4);api.beep(410+i*80);
    if(s.turn>=seasons.length){
     const won=s.trust>=7&&s.stores>=3&&s.calm>=6;
     api.finish(won,won?'Both islands signed the accord. The harbor stays open.':'The islands could not agree this season. Try a different path.');
    }
   }
   return{
    init(){const s=api.state;s.t=90;s.turn=0;s.trust=2;s.stores=3;s.calm=2;},
    tap(x,y){if(y>=168&&y<=385){const i=Math.floor((y-168)/72);if(i>=0&&i<3)choose(i);}},
    timeout(){if(!api.state.ended)api.finish(false,'The council ran out of time before choosing a path.');},
    draw(){
     const s=api.state;base('#142530');
     T('SMALL-ISLAND ACCORD',180,30,20,'#f4e9d1');
     T('SEASON '+(s.turn+1)+'/5',180,55,11,'#b9d2d0');
     const labels=[['TRUST',s.trust,'#77c2af'],['STORES',s.stores,'#e9bf71'],['CALM',s.calm,'#9cbde0']];
     for(let i=0;i<3;i++){const x=40+i*100;T(labels[i][0],x+36,81,9,'#c1d0cb');R(x,90,72,10,'#31434b',5);R(x,90,72*labels[i][1]/10,10,labels[i][2],5);T(String(labels[i][1]),x+36,117,12,'#f2ead7');}
     const season=seasons[Math.min(s.turn,4)];R(36,129,288,32,'#2a4148',10);T(season.name.toUpperCase(),180,145,12,'#f4d593');
     const opts=season.choices;
     for(let i=0;i<3;i++){
      const y=168+i*72,[dt,ds,dc]=opts[i][1];
      R(38,y,284,62,['#31504d','#3b4c50','#4d4148'][i],12);
      T((i+1)+'. '+opts[i][0],180,y+23,13,'#f3eddf');
      T('TRUST '+(dt>=0?'+':'')+dt+'   STORES '+(ds>=0?'+':'')+ds+'   CALM '+(dc>=0?'+':'')+dc,180,y+45,9,'#c5d7cf');
     }
     T('Choose with care; the accord is judged after season five.',180,412,9,'#bfd1cc');
     T('Goal: TRUST 7+   STORES 3+   CALM 6+',180,436,10,'#f1d79d');
    }
   };
  }
 );
})();