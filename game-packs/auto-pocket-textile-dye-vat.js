/* Pocket Textile Dye Vat — tune a four-stage dye bath for three cloth orders. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Textile Dye Vat','strategy','🧵','Prepare three vivid textile dye baths by balancing pigment and vat temperature.','Read each cloth order, adjust the red, yellow and blue pigment doses plus vat heat, then dye the cloth. Match all four settings for each order. Three clean batches earn 60 points; three ruined swatches or the 115-second shift end the run.'],
    api => {
      const {base,R,O,S,L,T}=api.art,U=api.colors;
      const batches=[
        {name:'MADDER SCARF',red:4,yellow:1,blue:0,heat:3,accent:'#ed7777'},
        {name:'MARIGOLD SASH',red:0,yellow:5,blue:1,heat:2,accent:'#f2c36c'},
        {name:'INDIGO WRAP',red:1,yellow:0,blue:5,heat:4,accent:'#91aaff'}
      ];
      function reset(s){
        s.score=0;s.elapsed=0;s.ended=false;s.t=115;s.level=1;
        s.batch=0;s.red=2;s.yellow=2;s.blue=2;s.heat=3;s.mistakes=0;
        s.note='Set the pigment doses and vat heat, then dye the swatch.';
      }
      function adjust(s,key,delta,max=5){s[key]=Math.max(0,Math.min(max,s[key]+delta));}
      function action(name){
        const s=api.state;
        if(s.ended||s.batch>=batches.length)return;
        const moves={
          'red-down':['red',-1],'red-up':['red',1],
          'yellow-down':['yellow',-1],'yellow-up':['yellow',1],
          'blue-down':['blue',-1],'blue-up':['blue',1],
          'heat-down':['heat',-1],'heat-up':['heat',1]
        };
        if(moves[name]){const [key,delta]=moves[name];adjust(s,key,delta);return;}
        if(name==='dye'){
          const target=batches[s.batch];
          if(s.red!==target.red||s.yellow!==target.yellow||s.blue!==target.blue||s.heat!==target.heat){
            s.mistakes++;s.note='Swatch came out off-shade · '+s.mistakes+'/3';api.beep(155);
            if(s.mistakes>=3)api.finish(false,'Three swatches missed their colour. Reset the vat and try a fresh batch.');
            return;
          }
          api.addScore(20);api.beep(680);
          if(s.batch===batches.length-1){api.finish(true,'All three cloth orders dyed to spec. The studio is ready!');return;}
          s.batch++;s.level=s.batch+1;s.red=2;s.yellow=2;s.blue=2;s.heat=3;
          s.note='Beautiful colour. The next cloth order is ready.';
        }
      }
      return {
        init(){reset(api.state);api.controls([
          ['RED −','red-down',true],['RED +','red-up',true],
          ['YELLOW −','yellow-down',true],['YELLOW +','yellow-up',true],
          ['BLUE −','blue-down',true],['BLUE +','blue-up',true],
          ['HEAT −','heat-down',true],['HEAT +','heat-up',true],
          ['DYE CLOTH','dye',true]
        ]);},
        action,
        timeout(){if(!api.state.ended)api.finish(false,'The dye-house shift ended before the three orders were finished.');},
        draw(){
          const s=api.state,b=batches[Math.min(s.batch,batches.length-1)];
          base('#202333');R(0,0,360,450,'#202333');
          T('POCKET TEXTILE DYE VAT',180,29,18,U.yellow);
          T('ORDER '+(s.batch+1)+' / 3 · '+b.name,180,55,11,U.mint);
          T('TARGET PIGMENTS · R '+b.red+'  Y '+b.yellow+'  B '+b.blue+'  ·  HEAT '+b.heat,180,80,9,b.accent);
          R(27,101,306,174,'#34394c',14);
          O(180,185,68,'#151c2b');O(180,185,58,'#59606c');
          O(180,185,47,'rgba(120,90,160,.35)');
          L(180,118,180,153,'#d9dce8',5);O(180,118,7,U.white);
          T('DYE BATH',180,263,10,U.white);
          const swatch='rgb('+Math.round(s.red*45)+','+Math.round(s.yellow*42)+','+Math.round(s.blue*45)+')';
          R(47,294,266,48,swatch,10);S(180,318,24,'#ffffff88',2);
          T('YOUR MIX',180,355,11,U.white);
          T('R '+s.red+'   Y '+s.yellow+'   B '+s.blue+'   HEAT '+s.heat,180,375,12,U.mint);
          T('SCORE '+s.score+' · RUINED '+s.mistakes+'/3 · '+Math.ceil(s.t)+'s',180,399,9,U.muted);
          T(s.note,180,430,9,U.white);
        }
      };
    }
  );
})();