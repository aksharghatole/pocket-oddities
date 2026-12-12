/* Pocket Tumble Tower — remove and rehome blocks without tipping the stack. */
(() => {
  'use strict';
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  window.PocketOddities.register([
    'Pocket Tumble Tower','strategy','🪵',
    'Move six blocks from a wobbly wooden tower without letting its balance drift.',
    'Tap a block in a middle tier with at least two blocks, then tap a lane above the tower to rehome it. Keep the weight near center and leave the bottom tier supported. Move six blocks to win; a topple ends the round.'
  ],api=>{
    const {base,R,O,T,L,panel}=api.art,s=()=>api.state;
    function finish(m,won){if(m.ended)return;m.ended=true;m.won=won;api.finish(won,won?'Six blocks safely rehomed. The tower stands taller than before.':'The tower leaned too far. Try a calmer order of moves.');}
    function choose(m,id){if(m.ended)return;if(m.phase==='remove'){
      const tier=Math.floor(id/3),slot=id%3,row=m.tower[tier];
      if(tier===0||tier===m.tower.length-1||!row?.[slot]||row.filter(Boolean).length<2){m.note='CHOOSE A BLOCK FROM A SUPPORTED MIDDLE TIER';api.beep(170);return;}
      row[slot]=false;m.held={tier,slot};m.phase='place';m.note='BLOCK LIFTED · CHOOSE A TOP LANE';api.beep(420);return;
    }
      const lane=clamp(id,0,2);if(!m.held)return;
      if(m.tower[0].filter(Boolean).length<2){finish(m,false);return;}
      if(m.tower.length>=8){finish(m,false);return;}
      if(m.tower.at(-1).filter(Boolean).length===3)m.tower.push([false,false,false]);
      m.tower.at(-1)[lane]=true;m.moves++;m.held=null;m.phase='remove';
      const mass=m.tower.slice(1).reduce((sum,row)=>sum+row.reduce((acc,filled,i)=>acc+(filled?i-1:0),0),0);
      m.balance=clamp(50+mass*4,0,100);m.note='BLOCK SET · '+(6-m.moves)+' MOVES LEFT';api.addScore(10);api.beep(560);
      if(m.balance<12||m.balance>88||m.tower[0].filter(Boolean).length<2)finish(m,false);
      else if(m.moves>=6)finish(m,true);
    }
    return{
      init(){Object.assign(s(),{t:70,tower:Array.from({length:6},()=>[true,true,true]),phase:'remove',held:null,moves:0,balance:50,ended:false,won:false,note:'LIFT A MIDDLE BLOCK, THEN PLACE IT UP TOP'});api.controls([['RELEASE HELD BLOCK','cancel',true]]);},
      tap(x,y){const m=s();if(m.phase==='place'&&y<145)choose(m,Math.round((x-60)/120));else if(y>=150&&y<380){const top=178+(8-m.tower.length)*34,tier=clamp(Math.round((y-top)/34),0,m.tower.length-1),slot=tier%2===0?clamp(Math.round((x-60)/80),0,2):clamp(Math.round((x-110)/40),0,2);choose(m,tier*3+slot);}},
      action(name){if(name==='cancel'&&s().phase==='place'){s().tower[s().held.tier][s().held.slot]=true;s().held=null;s().phase='remove';s().note='BLOCK RETURNED · CHOOSE A DIFFERENT ONE';}},
      timeout(){finish(s(),false);},
      draw(){const m=s();base('#24251f');R(0,0,360,450,'#24251f');T('TUMBLE TOWER',180,30,19,'#f0d9a2');T('MOVES '+m.moves+' / 6',87,62,11,'#b7d7c2');T('TIME '+Math.ceil(m.t)+'s',270,62,11,'#d4c99e');panel(28,83,304,295,'#363932');T(m.phase==='place'?'PLACE THE BLOCK':'LIFT A MIDDLE BLOCK',180,108,12,'#e7ce97');if(m.phase==='place'){for(let i=0;i<3;i++){panel(53+i*120,117,94,30,'#69765c');T('LANE '+(i+1),100+i*120,137,9,'#fff0bf');}}
      const gap=34,top=178+(8-m.tower.length)*gap;for(let tier=0;tier<m.tower.length;tier++){const row=m.tower[tier],y=top+tier*gap;for(let slot=0;slot<3;slot++)if(row[slot]){const horizontal=tier%2===0;const x=horizontal?60+slot*80:110+slot*40;const w=horizontal?72:32;panel(x-w/2,y-10,w,20,(m.held&&m.held.tier===tier&&m.held.slot===slot)?'#8b7f60':'#bb9363');L(x-w/2+5,y-5,x+w/2-5,y-5,'#ead1a1',1);}}
      R(43,391,274,12,'#4a5145',6);R(43,391,274*m.balance/100,12,m.balance<24||m.balance>76?'#de8e6f':'#83c69d',6);T('BALANCE',180,386,8,'#d7d1b7');T(m.note,180,428,9,m.ended&&!m.won?'#ef9b84':'#c8dab6');T('CENTER GRAVITY',180,446,8,'#9aa996');}
    };
  });
})();
