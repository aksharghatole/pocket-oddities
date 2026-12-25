/* Pocket Origami Foldworks — follow crease plans to fold three tiny creations. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Origami Foldworks','puzzle','📄','Fold paper in the right order to reveal three tiny creations.','Study each crease plan, then fold the paper edges in the shown order. Choose left, right, top or bottom. Three mistakes end the workshop.'],
    api => {
      const {base,R,O,L,T}=api.art, U=api.colors;
      const plans=[
        {name:'SAILBOAT',seq:['left','top','right'],marks:['◀','▲','▶']},
        {name:'PAPER CRANE',seq:['right','bottom','left'],marks:['▶','▼','◀']},
        {name:'POCKET STAR',seq:['top','left','bottom'],marks:['▲','◀','▼']}
      ];
      const labels={left:'FOLD LEFT',right:'FOLD RIGHT',top:'FOLD TOP',bottom:'FOLD BOTTOM'};
      function controls(){api.controls([['◀ FOLD LEFT','left',true],['FOLD RIGHT ▶','right',true],['▲ FOLD TOP','top',true],['▼ FOLD BOTTOM','bottom',true]]);}
      function resetRound(m){m.step=0;m.folded=[];m.note='Follow the crease plan in order.';}
      return {
        init(){
          const m=api.state;
          m.t=100;m.level=1;m.stage=0;m.step=0;m.misses=0;m.folded=[];m.note='Fold the edges in the order shown.';m.lastFold='';
          controls();
        },
        action(name){
          const m=api.state;
          if(name==='restart'){this.init();return;}
          if(m.ended||!labels[name]||m.stage>=plans.length)return;
          const plan=plans[m.stage];
          if(name!==plan.seq[m.step]){
            m.misses++;m.note='Wrong crease. Unfold and follow the sequence.';api.beep(165);
            resetRound(m);
            if(m.misses>=3)api.finish(false,'Three crease mistakes. The paper workshop is closed.');
            return;
          }
          m.folded.push(name);m.lastFold=name;m.step++;m.note='Good crease · '+m.step+'/3';api.beep(360+m.step*70);
          if(m.step===plan.seq.length){
            api.addScore(20);m.stage++;m.level=m.stage+1;
            if(m.stage===plans.length){api.finish(true,'Three paper creations completed. Beautifully folded!');return;}
            resetRound(m);m.note='New model: '+plans[m.stage].name;
          }
        },
        tap(x,y){
          if(y<125||y>365)return;
          if(x<90)this.action('left');
          else if(x>270)this.action('right');
          else if(y<225)this.action('top');
          else this.action('bottom');
        },
        update(dt){},
        timeout(){api.finish(false,'The folding workshop ran out of time.');},
        draw(){
          const m=api.state,plan=plans[Math.min(m.stage,2)];
          base('#182238');
          T('ORIGAMI FOLDWORKS',180,35,19,U.yellow);
          T('MODEL '+(m.stage+1)+' / 3  ·  '+plan.name,180,64,13,U.white);
          R(55,103,250,244,'#e8e2d2',10);
          m.folded.forEach((edge,i)=>{
            const shade=['#f5d58b','#efb6a0','#b9d6ef'][i%3];
            if(edge==='left')R(55+i*7,103,125-i*7,244,shade,6);
            if(edge==='right')R(180,103,125-i*7,244,shade,6);
            if(edge==='top')R(55,103+i*7,250,122-i*7,shade,6);
            if(edge==='bottom')R(55,225,250,122-i*7,shade,6);
          });
          L(180,103,180,347,'#56627b',1);L(55,225,305,225,'#56627b',1);O(180,225,5,'#6c7890');
          T('CREASE PLAN',180,378,12,U.mint);
          T(plan.marks.map((mark,i)=>i<m.step?'✓':mark).join('   '),180,402,20,U.white);
          T(m.note,180,433,11,m.misses?U.pink:U.muted);
          T('MISTAKES '+m.misses+'/3',180,459,10,U.muted);
        }
      };
    }
  );
})();
