/* Pocket Prism Lab — mix three beams of light to recreate the requested color. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Prism Lab','puzzle','🔮','Mix red, green, and blue light to match three glowing glass samples.','Tap the colored light switches to toggle each beam. Light adds together: red + green makes yellow, green + blue makes cyan, and red + blue makes magenta. Cast your mix when it matches the sample.'],
    api => {
      const {base,R,O,L,T}=api.art,U=api.colors;
      const targets=[[1,1,0],[0,1,1],[1,0,1]];
      const channels=[{name:'RED',hex:'#ff5f6d'},{name:'GREEN',hex:'#5ce3a1'},{name:'BLUE',hex:'#71a6ff'}];
      function act(name){
        const m=api.state;if(m.ended)return;
        const i=channels.findIndex(c=>c.name.toLowerCase()===name);
        if(i>=0){m.lights[i]=!m.lights[i];m.note='The beams mix where they overlap.';return;}
        if(name!=='cast')return;
        if(m.lights.every((v,j)=>Number(v)===targets[m.sample][j])){
          api.addScore(10);m.sample++;m.lights=[false,false,false];m.note='Perfect color! Next sample.';
          if(m.sample===targets.length)api.finish(true,'Three colors matched. The prism shop is glowing!');
        }else{
          m.misses--;m.note='Not quite the sample. Change the beams and try again.';
          api.beep(175);
          if(m.misses===0)api.finish(false,'The glass cooled before you found the colors.');
        }
      }
      function color(m){
        const rgb=m.lights.map((on,i)=>on?[255,0,0][i]+(i===1?0:0):0);
        const r=m.lights[0]?255:0,g=m.lights[1]?255:0,b=m.lights[2]?255:0;
        return 'rgb('+r+','+g+','+b+')';
      }
      return {
        init(){const m=api.state;m.sample=0;m.lights=[false,false,false];m.misses=3;m.note='Switch on the beams that make the target.';api.controls([['RED','red'],['GREEN','green'],['BLUE','blue'],['CAST COLOR','cast',true]]);},
        action(name){act(name);},
        tap(x,y){if(y<285)return;act(x<90?'red':x<180?'green':x<270?'blue':'cast');},
        draw(){
          const m=api.state,target=targets[Math.min(m.sample,2)];
          base('#171d32');R(0,0,360,450,'#171d32',0);
          T('POCKET PRISM LAB',180,38,21,U.yellow);
          T('SAMPLE '+Math.min(m.sample+1,3)+' / 3   ·   MISSES '+m.misses,180,68,11,U.mint);
          R(31,94,298,269,'#242e49',20);
          T('MATCH THIS GLASS',180,124,11,U.white);
          R(148,143,64,54,'rgb('+(target[0]*255)+','+(target[1]*255)+','+(target[2]*255)+')',14);
          T('YOUR LIGHT',180,222,11,U.white);
          const mixed=color(m);
          R(127,240,106,72,mixed,16);
          for(let i=0;i<3;i++){
            const y=331+i*2,x=76+i*104;
            O(x,y,16,channels[i].hex);
            if(m.lights[i])O(x,y,7,'#ffffff');
          }
          T(m.note,180,399,11,m.note.startsWith('Perfect')?U.mint:U.white);
          T('Toggle red · green · blue · cast',180,436,10,U.yellow);
        }
      };
    }
  );
})();
