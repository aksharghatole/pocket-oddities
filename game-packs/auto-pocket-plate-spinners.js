/* Pocket Plate Spinners — keep three circus plates turning with deliberate taps. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Plate Spinners','reflex','🎪','Keep three spinning plates alive: one careful tap boosts a plate while the others slow down.','Each beat, every plate loses one spin. Tap or choose one plate to give it three spins back. Keep all three above zero for twelve beats; letting any plate wobble out ends the act.'],
    api => {
      const {base,R,O,S,L,T}=api.art,U=api.colors;
      const xs=[78,180,282],names=['LEFT','MIDDLE','RIGHT'],limit=12;
      function spin(index){
        const m=api.state;if(m.ended||m.beat>=limit)return;
        if(index<0||index>2)return;
        m.spin=m.spin.map((v,i)=>Math.min(6,v+(i===index?3:0)-1));
        m.beat++;m.last=index;
        if(m.spin.some(v=>v<=0)){
          api.finish(false,'A plate wobbled away. Give the slowest plate your next tap.');
          return;
        }
        api.addScore(1);
        m.note='Nice save. Watch all three rims.';
        if(m.beat>=limit)api.finish(true,'Twelve beats, three plates, no crashes. Encore!');
      }
      return {
        init(){
          const m=api.state;m.spin=[4,4,4];m.beat=0;m.last=-1;m.note='Start with the plate that needs help.';
          api.controls([['LEFT PLATE','left'],['MIDDLE PLATE','middle'],['RIGHT PLATE','right']]);
        },
        action(name){spin({left:0,middle:1,right:2}[name]);},
        tap(x,y){
          const i=xs.reduce((best,cx,n)=>Math.abs(cx-x)<Math.abs(cx-xs[best])?n:best,0);
          spin(i);
        },
        draw(){
          const m=api.state;
          base('#202239');
          T('POCKET PLATE SPINNERS',180,41,20,U.yellow);
          T('BEAT '+m.beat+' / '+limit,180,71,13,U.mint);
          T('Tap a plate each beat. All three lose one spin.',180,98,10,U.white);
          R(25,125,310,230,'#30334c',18);
          xs.forEach((x,i)=>{
            const energy=m.spin[i],color=energy<=2?U.pink:energy<=4?U.yellow:U.mint;
            O(x,193,54,'#151b2d');
            O(x,193,42,i===m.last&&m.note.startsWith('Nice')?'#f2d77c':'#93a6bd');
            O(x,193,28,'#252a42');
            O(x,193,11,'#f5c45f');
            T(names[i],x,267,11,U.white);
            R(x-34,293,68,12,'#191e32',6);
            R(x-32,295,64*Math.max(0,energy)/6,8,color,4);
            T('SPIN '+energy,x,328,10,color);
          });
          for(let i=0;i<limit;i++){
            O(90+i*16,383,4,i<m.beat?U.mint:'#596078');
          }
          T(m.note,180,420,11,U.muted);
          T('Give three spins to one plate; the others coast.',180,444,10,U.white);
        }
      };
    }
  );
})();
