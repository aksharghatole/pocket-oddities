/* Pocket Knot Orchestra — trade the tuning pegs until the three strings stop crossing. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Knot Orchestra','puzzle','🪢',
    'Untangle three strings, then play the encore in its exact peg order.',
    'Tap two pegs to swap their places. Clear every crossing and match the clockwise encore order 1–4–2–5–3–6 in seven swaps or fewer before the concert timer ends.'
  ], api => {
    const {base,R,O,T,L,panel}=api.art;
    const pegs=[[180,126],[276,182],[276,298],[180,354],[84,298],[84,182]];
    const strings=[[0,3],[1,4],[2,5]];
    const encore=[0,3,1,4,2,5];
    const s=()=>api.state;
    function intersects(a,b,c,d){
      const orient=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
      return orient(a,b,c)*orient(a,b,d)<0&&orient(c,d,a)*orient(c,d,b)<0;
    }
    function crossings(){
      const m=s();let total=0;
      for(let i=0;i<strings.length;i++)for(let j=i+1;j<strings.length;j++){
        const a=strings[i].map(label=>pegs[m.order.indexOf(label)]);
        const b=strings[j].map(label=>pegs[m.order.indexOf(label)]);
        if(intersects(a[0],a[1],b[0],b[1]))total++;
      }
      return total;
    }
    function choose(slot){
      const m=s();if(m.ended)return;
      if(m.selected===null){m.selected=slot;m.note='Choose another peg to swap places.';api.beep(340);return;}
      if(m.selected===slot){m.selected=null;m.note='Peg selection cleared.';return;}
      [m.order[m.selected],m.order[slot]]=[m.order[slot],m.order[m.selected]];
      m.selected=null;m.moves++;m.crossings=crossings();
      const inEncore=m.order.every((label,slot)=>label===encore[slot]);
      m.note=inEncore?'Encore order matched! The orchestra can play.':m.crossings===0?'Strings clear — match the encore order.':m.crossings+' crossing'+(m.crossings===1?'':'s')+' remain. '+(7-m.moves)+' swaps left.';
      api.beep(m.crossings===0?700:420);
      if(m.crossings===0&&inEncore){api.addScore(Math.max(10,80-m.moves*8));api.finish(true,'Three strings sing freely in the right order. The knot orchestra is ready!');}
      else if(m.moves>=7)api.finish(false,'The pegs ran out of swaps. Try a different untangling order.');
    }
    return {
      init(){
        Object.assign(s(),{t:60,order:[0,1,2,3,4,5],selected:null,moves:0,ended:false,note:'Tap one peg, then another to swap them.'});
        s().crossings=crossings();
        api.controls([['CANCEL PICK','cancel',true]]);
      },
      action(name){if(name==='cancel'&&!s().ended){s().selected=null;s().note='Peg selection cleared.';}},
      tap(x,y){
        const m=s();if(m.ended)return;
        let nearest=-1,best=34*34;
        for(let i=0;i<pegs.length;i++){const dx=x-pegs[i][0],dy=y-pegs[i][1],d=dx*dx+dy*dy;if(d<best){best=d;nearest=i;}}
        if(nearest>=0)choose(nearest);
      },
      update(dt){const m=s();if(!m.ended){m.t=Math.max(0,m.t-dt);if(m.t===0)api.finish(false,'The concert began while the strings were still tangled.');}},
      draw(){
        const m=s();base('#211b2c');R(0,0,360,450,'#211b2c');
        T('KNOT ORCHESTRA',180,30,20,'#f1d49a');
        T('CROSSINGS '+m.crossings+'  ·  SWAPS '+m.moves+'/7  ·  '+Math.ceil(m.t)+'s',180,62,11,'#c9bddb');
        R(30,96,300,274,'#302742',18);
        for(let i=0;i<strings.length;i++){
          const [a,b]=strings[i],pa=pegs[m.order.indexOf(a)],pb=pegs[m.order.indexOf(b)];
          L(pa[0],pa[1],pb[0],pb[1],['#ef9f8c','#88d2c4','#edcf77'][i],5);
        }
        pegs.forEach(([x,y],slot)=>{
          const label=m.order[slot],active=m.selected===slot;
          O(x,y,20,active?'#fff0ad':'#514363');
          O(x,y,14,['#f0a18d','#7fd2c5','#f0d078','#b99bec','#91c2f0','#e9a6c8'][label]);
          T(String(label+1),x,y+5,13,'#241c31');
        });
        panel(20,386,320,47,'#302742');
        T('ENCORE  1 — 4 — 2 — 5 — 3 — 6',180,401,9,'#f1d49a');
        T(m.note,180,420,9,m.note.includes('remain')?'#edb6a2':'#e5dcef');
      }
    };
  });
})();
