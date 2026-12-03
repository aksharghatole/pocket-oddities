/* Pocket Portrait Parlor — remember each visitor's two-piece portrait request. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Portrait Parlor','puzzle','🖼️','Remember a visitor’s odd outfit, then dress their portrait from memory.','Study each visitor’s two requested accessories. Tap READY when you have memorized them, choose exactly two accessories, then SNAP. Four portraits make a perfect sitting; three wrong snapshots end the session.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const rounds=[
        {name:'THE MOONKEEPER',items:['hat','bow']},
        {name:'THE LIBRARY MOTH',items:['glasses','scarf']},
        {name:'THE LITTLE ADMIRAL',items:['hat','scarf']},
        {name:'THE NIGHT BAKER',items:['glasses','bow']}
      ];
      const items=['hat','glasses','scarf','bow'];
      const icons={hat:'♟',glasses:'◉',scarf:'〰',bow:'✿'};
      function init(){
        const m=api.state;m.round=0;m.phase='brief';m.selected=[];m.misses=0;m.message='Study the request, then tap READY.';
        api.controls([['READY','ready',true],['HAT','hat'],['GLASSES','glasses'],['SCARF','scarf'],['BOW','bow'],['SNAP PORTRAIT','snap',true]]);
      }
      function action(name){
        const m=api.state;if(m.phase==='done')return;
        if(name==='ready'&&m.phase==='brief'){m.phase='dress';m.selected=[];m.message='Build the portrait from memory.';return;}
        if(m.phase!=='dress')return;
        if(items.includes(name)){
          const i=m.selected.indexOf(name);
          if(i>=0)m.selected.splice(i,1);
          else if(m.selected.length<2)m.selected.push(name);
          m.message=m.selected.length===2?'Two chosen. SNAP when ready.':'Choose one more accessory.';
          return;
        }
        if(name==='snap'){
          const target=rounds[m.round].items;
          const correct=m.selected.length===2&&target.every(x=>m.selected.includes(x));
          if(correct){
            api.addScore();m.round++;
            if(m.round===rounds.length){m.phase='done';api.finish(true,'Four portraits, four perfectly remembered personalities.');}
            else{m.phase='brief';m.selected=[];m.message='Next visitor. Study their request.';}
          }else{
            m.misses++;m.selected=[];m.message='That portrait is not quite right.';
            if(m.misses>=3){m.phase='done';api.finish(false,'The visitors went home with the wrong accessories. Try again.');}
          }
        }
      }
      return {
        init,action,
        tap(x,y){if(y<350||y>445)return;if(y<405)action('ready');else if(x<90)action('hat');else if(x<180)action('glasses');else if(x<270)action('scarf');else action('bow');},
        draw(){
          const m=api.state,r=rounds[Math.min(m.round,rounds.length-1)];
          base('#211e32');T('POCKET PORTRAIT PARLOR',180,34,18,'#fff0d4');
          T('SITTING '+Math.min(m.round+1,4)+' / 4     MISSES '+m.misses+'/3',180,60,11,'#cbbce8');
          R(42,78,276,240,'#332d49',20);
          O(180,152,43,'#e8c99f');O(165,144,4,'#34283a');O(195,144,4,'#34283a');
          L(169,169,191,169,'#9c5e66',2);
          if(m.phase==='brief'){
            T(r.name,180,207,13,'#fff0d4');T('REQUESTED ACCESSORIES',180,232,10,'#bdb0d8');
            T(icons[r.items[0]]+'   +   '+icons[r.items[1]],180,270,29,'#f5cf72');
            T(r.items.map(x=>x.toUpperCase()).join('  +  '),180,297,10,'#e4d9f2');
          }else{
            T(r.name,180,207,13,'#fff0d4');T('DRESSING FROM MEMORY',180,234,11,'#bdb0d8');
            T(m.selected.length?m.selected.map(x=>icons[x]).join('  '):'?',180,277,27,'#f5cf72');
            T('SELECTED '+m.selected.length+' / 2',180,300,10,'#e4d9f2');
          }
          const labels=['HAT','GLASSES','SCARF','BOW'];
          [48,136,224,312].forEach((x,i)=>{const on=m.selected.includes(items[i]);R(x-37,365,74,42,on?'#a27645':'#514967',10);T(icons[items[i]]+' '+labels[i],x,391,9,'#fff0d4');});
          T(m.message,180,430,10,'#d6cde6');
        }
      };
    }
  );
})();