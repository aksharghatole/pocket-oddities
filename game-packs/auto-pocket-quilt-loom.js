/* Pocket Quilt Loom — weave three textile motifs one thread at a time. */
(() => {
  'use strict';
  const colors = [
    { key:'red', label:'CRIMSON', hex:'#ed6b73' },
    { key:'blue', label:'INDIGO', hex:'#719ee8' },
    { key:'gold', label:'OCHRE', hex:'#efc36b' },
    { key:'green', label:'SAGE', hex:'#79c69b' }
  ];
  const panels = [
    { name:'SUNRISE STRIPE', pattern:['red','gold','red','gold','red','gold','red','gold'], hint:'A warm two-colour stripe.' },
    { name:'RIVER DIAMOND', pattern:['blue','green','green','blue','green','blue','blue','green'], hint:'Follow the cool river-diamond motif.' },
    { name:'GARDEN STAR', pattern:['gold','red','green','blue','blue','green','red','gold'], hint:'Mirror the garden colours toward the centre.' }
  ];
  window.PocketOddities.register(
    ['Pocket Quilt Loom','puzzle','🧵','Weave three colourful quilt panels by threading each motif in the right order.','Choose the thread colour shown in the loom pattern, one pick at a time. Finish all eight picks on each panel. Three wrong picks ruin the quilt; restart any time.'],
    api => {
      const {base,R,O,T,L}=api.art;
      const colorFor=key=>colors.find(c=>c.key===key);
      function resetPanel(s,index) {
        s.panel=index;s.pick=0;s.note=panels[index].hint;
      }
      function resetAll(s) {
        s.panel=0;s.pick=0;s.misses=0;s.t=105;s.score=0;s.ended=false;s.note=panels[0].hint;
      }
      return {
        init() {
          resetAll(api.state);
          api.controls([
            ['CRIMSON','thread-red',true],
            ['INDIGO','thread-blue',true],
            ['OCHRE','thread-gold',true],
            ['SAGE','thread-green',true],
            ['RESTART','restart',true]
          ]);
        },
        action(name) {
          const s=api.state;
          if(name==='restart'){resetAll(s);return;}
          if(s.ended)return;
          const key=name.startsWith('thread-')?name.slice(7):'';
          if(!colorFor(key))return;
          const panel=panels[s.panel];
          if(key!==panel.pattern[s.pick]){
            s.misses++;
            s.note='Wrong shuttle. Check the motif and try this pick again.';
            api.beep(160);
            if(s.misses>=3)api.finish(false,'Three wrong threads tangled the quilt. Try the pattern again.');
            return;
          }
          s.pick++;
          api.addScore(10);
          api.beep(420+colors.findIndex(c=>c.key===key)*75);
          if(s.pick===panel.pattern.length){
            if(s.panel===panels.length-1){
              api.addScore(Math.max(0,Math.ceil(s.t)));
              api.finish(true,'Three panels woven! Your quilt is ready for the winter market.');
              return;
            }
            const next=s.panel+1;
            resetPanel(s,next);
            s.note='Panel complete! '+panels[next].name+' is on the loom.';
          }else{
            s.note='Good pick · '+s.pick+' of 8 woven.';
          }
        },
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The loom closed before the quilt was finished.');},
        draw(){
          const s=api.state;
          const panel=panels[s.panel];
          base('#202638');
          T('POCKET QUILT LOOM',180,34,20,'#f4dca7');
          T('PANEL '+(s.panel+1)+' / 3 · '+panel.name,180,65,11,'#a9c9e8');
          T('MATCH THE THREAD PATTERN',180,100,12,'#f4dca7');
          const startX=48, cellW=33, gap=6, y=126;
          panel.pattern.forEach((key,i)=>{
            const c=colorFor(key),x=startX+i*(cellW+gap);
            R(x,y,cellW,43,c.hex,5);
            if(i<s.pick)R(x+10,y+12,13,19,'#ffffff',3);
            else R(x+10,y+12,13,19,'#18202d',3);
            T(String(i+1),x+cellW/2,y+59,9,'#d9e2ef');
          });
          R(30,205,300,91,'#39465c',10);
          T('WOVEN CLOTH',180,225,11,'#d6e4f4');
          for(let i=0;i<8;i++){
            const x=43+i*34;
            const c=colorFor(panel.pattern[i]);
            R(x,241,28,36,i<s.pick?c.hex:'#68758a',4);
            if(i<s.pick)O(x+14,259,5,'#f8f2df');
          }
          T(s.note,180,324,11,'#f4dca7');
          T('PICKS '+s.pick+'/8   ·   TANGLES '+s.misses+'/3',180,351,11,'#d6e4f4');
          T('Choose a shuttle below',180,381,10,'#a9c9e8');
          colors.forEach((c,i)=>{
            const x=48+i*72;
            O(x+12,414,10,c.hex);
            T(c.label,x+12,439,8,'#e5edf7');
          });
        }
      };
    }
  );
})();
