/* Pocket Fossil Prep — uncover delicate fossils with the right tools, in the right order. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Fossil Prep','puzzle','🦴','Carefully excavate three fossils by choosing the right preparation tool for each layer.','Read each layer clue and choose BRUSH, AIR or PICK. Brush loose sediment, blow away fine dust, and use the pick only on hard matrix. Wrong tools damage the specimen. Prepare all nine layers before time runs out.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const finds=[
        {name:'TRILOBITE',layers:[['brush','Loose sand'],['air','Fine dust'],['pick','Hard limestone']]},
        {name:'AMMONITE',layers:[['pick','Hard shale'],['brush','Soft sediment'],['air','Fine dust']]},
        {name:'FERN IMPRINT',layers:[['air','Fine dust'],['brush','Loose clay'],['pick','Hard matrix']]}
      ];
      const labels={brush:'BRUSH',air:'AIR',pick:'PICK'};
      function reset(s){s.fossil=0;s.layer=0;s.mistakes=0;s.timer=105;s.score=0;s.note='Choose a tool for the exposed layer.';s.ended=false;s.complete=false;}
      function act(s,tool){
        if(s.ended||s.complete)return;
        const [needed,clue]=finds[s.fossil].layers[s.layer];
        if(tool!==needed){
          s.mistakes++;s.note='Too rough for '+clue.toLowerCase()+' · '+s.mistakes+'/3 specimen damage';
          api.beep(150);
          if(s.mistakes>=3){s.ended=true;api.finish(false,'The specimen was damaged beyond recovery.');}
          return;
        }
        api.addScore(35);api.beep(480+s.layer*70);
        s.layer++;
        if(s.layer===3){
          s.fossil++;
          if(s.fossil===finds.length){s.complete=true;s.ended=true;api.finish(true,'All three fossils were prepared and preserved!');return;}
          s.layer=0;s.note=finds[s.fossil].name+' exposed. Continue carefully.';
        }else s.note='Layer cleared. '+finds[s.fossil].layers[s.layer][1]+' remains.';
      }
      return {
        init(){const s=api.state;reset(s);api.controls([['SOFT BRUSH','brush',true],['AIR PUFFER','air',true],['MICRO PICK','pick',true],['RESTART','restart']]);},
        action(name){const s=api.state;if(name==='restart'){reset(s);return;}if(labels[name])act(s,name);},
        update(dt){const s=api.state;if(s.ended)return;s.timer=Math.max(0,s.timer-dt);if(s.timer===0){s.ended=true;api.finish(false,'The field laboratory closed before preparation was complete.');}},
        timeout(){const s=api.state;if(!s.ended){s.ended=true;api.finish(false,'The field laboratory closed before preparation was complete.');}},
        draw(){
          const s=api.state,f=finds[Math.min(s.fossil,2)],layer=f.layers[Math.min(s.layer,2)];
          base('#172b35');R(0,0,360,450,'#172b35');
          T('POCKET FOSSIL PREP',180,31,19,'#f3e5c8');
          T('SPECIMEN '+(s.fossil+1)+'/3',92,61,11,'#a8d9d0');
          T('DAMAGE '+s.mistakes+'/3',270,61,11,'#f3a58f');
          R(34,83,292,236,'#344b50',18);R(53,103,254,195,'#c3a77b',13);
          for(let i=0;i<5;i++)L(67,130+i*34,293,130+i*34,'#a68a62',2);
          O(180,204,54,'#d7c49b');O(180,204,39,'#a98b60');O(180,204,27,'#e4d5ad');
          T(f.name,180,119,14,'#fff1d5');
          T('EXPOSED LAYER '+(s.layer+1)+'/3',180,333,12,'#f1d8a8');
          R(39,344,282,38,'#29424a',10);T(layer[1].toUpperCase(),180,368,14,'#e4eee0');
          T('TIME '+Math.ceil(s.timer)+'s',180,407,12,'#f1d8a8');
          T(s.note,180,438,10,s.mistakes?'#ffb29b':'#c7ded5');
        }
      };
    }
  );
})();
