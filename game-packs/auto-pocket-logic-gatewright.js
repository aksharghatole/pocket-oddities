/* Pocket Logic Gatewright — identify the gate that reproduces each circuit's truth table. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Logic Gatewright','puzzle','🔌','Repair three logic boards by choosing the gate that matches each truth table.','Read the four input/output rows. Select AND, OR, XOR, or NAND, then CHECK the circuit. Three incorrect gate choices or an expired shift ends the workshop.'],
    api => {
      const {base,R,T,L}=api.art,U=api.colors;
      const gates=['AND','OR','XOR','NAND'];
      const tables={
        AND:[0,0,0,1],OR:[0,1,1,1],XOR:[0,1,1,0],NAND:[1,1,1,0]
      };
      const boards=[
        {name:'SIGNAL SPLITTER',target:'XOR'},
        {name:'SAFETY INTERLOCK',target:'AND'},
        {name:'FAILSAFE RELAY',target:'NAND'}
      ];
      function reset(s){
        s.score=0;s.board=0;s.selected='AND';s.errors=0;s.remaining=100;s.t=100;s.ended=false;
        s.note='Match the expected output column, then check the gate.';
      }
      function finish(s,won,message){if(s.ended)return;api.finish(won,message);}
      function check(s){
        if(s.ended)return;
        const target=tables[boards[s.board].target],guess=tables[s.selected];
        if(target.every((v,i)=>v===guess[i])){
          api.addScore(20);api.beep(650);s.board++;
          if(s.board===boards.length){finish(s,true,'All three truth tables match. The logic boards are repaired!');return;}
          s.note='Circuit verified. Move to the next board.';
        }else{
          s.errors++;s.note='Output mismatch. Compare all four rows.';api.beep(160);
          if(s.errors>=3)finish(s,false,'Three incorrect gate selections overloaded the workshop.');
        }
      }
      function act(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(gates.includes(name)){s.selected=name;s.note=name+' gate selected. Compare its output column.';}
        else if(name==='check')check(s);
      }
      const controls=[['AND','AND',true],['OR','OR',true],['XOR','XOR',true],['NAND','NAND',true],['CHECK','check',true],['RESTART','restart']];
      return {
        init(){reset(api.state);api.controls(controls);},
        action:act,
        tap(x,y){
          const s=api.state;if(s.ended)return;
          if(y>=280&&y<=365){const i=Math.max(0,Math.min(3,Math.floor(x/90)));act(gates[i]);}
          else if(y>=375&&y<=430)act('check');
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.remaining=Math.max(0,s.remaining-dt);s.t=s.remaining;
          if(s.remaining<=0)finish(s,false,'The logic workshop closed before the boards were repaired.');
        },
        draw(){
          const s=api.state,complete=s.board>=boards.length,board=boards[Math.min(s.board,boards.length-1)];
          base('#17243a');T('POCKET LOGIC GATEWRIGHT',180,29,19,U.yellow);
          T(complete?'ALL BOARDS VERIFIED':'BOARD '+(s.board+1)+'/3 · '+board.name,180,56,11,U.mint);
          R(24,78,312,224,'#263a53',13);
          T('A',70,103,13,U.white);T('B',133,103,13,U.white);
          T('EXPECTED',218,103,11,U.yellow);
          T('SELECTED',295,103,10,U.mint);
          const rows=[[0,0],[0,1],[1,0],[1,1]];
          rows.forEach(([a,b],i)=>{
            const y=137+i*37;
            R(42,y-14,274,29,'#314963',6);
            T(String(a),70,y+2,15,U.white);T(String(b),133,y+2,15,U.white);
            T(complete?'✓':String(tables[board.target][i]),218,y+2,16,U.yellow);
            T(complete?'✓':String(tables[s.selected][i]),295,y+2,16,U.mint);
          });
          L(163,116,163,282,'#61758c',1);
          R(24,315,312,51,'#263a53',10);
          T('GATE: '+s.selected+'   ·   ERRORS '+s.errors+'/3',180,341,13,U.white);
          R(24,381,312,43,'#314963',9);
          T(s.note,180,402,10,U.white);
          T('100s WORKSHOP · '+Math.ceil(s.remaining)+'s LEFT',180,447,10,U.muted);
        }
      };
    }
  );
})();
