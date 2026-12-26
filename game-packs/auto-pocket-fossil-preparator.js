/* Pocket Fossil Preparator — expose fossils by choosing the right tool for each sediment layer. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Fossil Preparator','strategy','🦴','Carefully uncover three fossils by selecting the right preparation tool for each sediment layer.','Read the layer clue, choose a soft brush, micro-pick or air puffer, then clear five layers per specimen. The wrong tool can damage the fossil. Finish all three specimens before time runs out.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const sites=[
        {name:'AMMONITE',layers:['brush','air','brush','pick','brush'],clues:['Loose silt','Fine dust','Soft clay','Hard shell','Final veil']},
        {name:'TRILOBITE',layers:['air','brush','pick','pick','brush'],clues:['Powder crust','Fine sand','Rock seam','Matrix ridge','Eye detail']},
        {name:'FERN IMPRINT',layers:['brush','brush','air','pick','air'],clues:['Leaf dust','Soft shale','Dust pocket','Stone edge','Last trace']}
      ];
      const labels={brush:'SOFT BRUSH',pick:'MICRO PICK',air:'AIR PUFFER'};
      const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
      const state=()=>{if(!api.state)api.state={};return api.state;};
      function reset(s){Object.assign(s,{site:0,layer:0,damage:0,elapsed:0,remaining:110,score:0,ended:false,tool:'brush',note:'Choose a tool for the exposed sediment.'});}
      function act(name){
        const s=state();if(name==='restart'){reset(s);return;}if(s.ended)return;
        if(name==='brush'||name==='pick'||name==='air'){s.tool=name;s.note=labels[name]+' selected.';return;}
        if(name==='clear'){
          const target=sites[s.site].layers[s.layer];
          if(s.tool===target){
            s.layer++;api.addScore(10);api.beep(540+s.layer*35);
            s.note='Layer cleared cleanly.';
            if(s.layer===5){s.site++;s.layer=0;if(s.site===sites.length){api.finish(true,'Three fossils prepared without damage.');return;}s.note='New specimen: '+sites[s.site].name+'.';}
          }else{
            s.damage++;s.note='Wrong tool! The fossil surface is chipped.';
            api.beep(130);
            if(s.damage>=3){api.finish(false,'Three fossil surfaces were damaged.');}
          }
        }
      }
      return {
        init(){reset(state());api.controls([['BRUSH','brush',true],['MICRO PICK','pick',true],['AIR','air',true],['CLEAR LAYER','clear',true],['RESTART','restart']]);},
        action(name){act(name);},
        tap(x,y){if(y<350)return;if(x<90)act('brush');else if(x<180)act('pick');else if(x<270)act('air');else act('clear');},
        update(dt){const s=state();if(s.ended)return;s.elapsed+=clamp(dt,0,.05);s.remaining=Math.max(0,110-s.elapsed);if(s.remaining<=0){api.finish(false,'The field session ended before preparation was complete.');}},
        timeout(){const s=state();if(!s.ended){api.finish(false,'The field session ended before preparation was complete.');}},
        draw(){
          const s=state(),site=sites[Math.min(s.site,2)],clue=site.clues[Math.min(s.layer,4)];
          base('#202b35');R(0,0,360,450,'#202b35');
          T('FOSSIL PREPARATOR',180,28,20,'#f0d5a6');
          T('SPECIMEN '+Math.min(s.site+1,3)+'/3  ·  DAMAGE '+s.damage+'/3  ·  '+Math.ceil(s.remaining)+'s',180,54,10,'#b9c8c9');
          R(20,76,320,48,'#354550',10);T(site.name,180,100,16,'#f5e0b8');
          R(28,140,304,172,'#5c5042',15);
          for(let i=0;i<5;i++){
            R(48+i*53,170,43,95,i<s.layer?'#9a8060':'#77644e',5);
            if(i<s.layer){O(69+i*53,217,10,'#d9c6a0');}
            else {L(54+i*53,185,82+i*53,270,'#927d62',2);}
          }
          O(180,260,Math.max(10,22+s.layer*5),'#c8b28a');O(180,260,Math.max(5,9+s.layer*2),'#6c5946');
          T('LAYER '+(s.layer+1)+'/5',180,326,11,'#e8d5b5');
          R(20,342,320,64,'#344751',10);
          T('CLUE: '+clue.toUpperCase(),180,356,10,'#e9d4ac');
          const names=['BRUSH','PICK','AIR','CLEAR'],xs=[60,140,220,300];
          names.forEach((n,i)=>{R(xs[i]-34,369,68,28,(i===0&&s.tool==='brush'||i===1&&s.tool==='pick'||i===2&&s.tool==='air')?'#8a7655':'#526571',7);T(n,xs[i],383,10,'#fff1d6');});
          T('TOOL '+labels[s.tool]+' · SCORE '+s.score,180,430,10,'#e6d0aa');
          T('SPECIMENS PREPARED '+s.site+'/3',180,444,9,'#c0d2d4');
        }
      };
    }
  );
})();