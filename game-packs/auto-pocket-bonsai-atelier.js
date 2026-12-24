/* Pocket Bonsai Atelier — prune living branches to match three exhibition silhouettes. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Bonsai Atelier','puzzle','🌳','Shape three miniature bonsai by pruning the exact branches needed to match each exhibition silhouette.','Study the target tree, then tap CUT on branches that should not remain. Keep the trunk and every branch shown in the target. Press INSPECT when your silhouette matches. Three mistakes end the workshop.'],
    api => {
      const {base,R,O,S,L,T}=api.art;
      const names=['LOWER LEFT','UPPER LEFT','CROWN','UPPER RIGHT','LOWER RIGHT'];
      const targets=[
        [true,false,true,false,true],
        [false,true,true,false,true],
        [true,true,false,true,false]
      ];
      const specimens=['MOUNTAIN PINE','WIND-SWEPT JUNIPER','CASCADE MAPLE'];
      const points=[
        [70,300,116,258],[78,252,120,218],[90,208,120,160],[102,250,144,216],[112,298,151,260]
      ];
      function resetTree(m){
        m.alive=[true,true,true,true,true];
        m.note='Prune only the branches missing from the target.';
      }
      function reset(m){
        m.tree=0;m.misses=0;m.elapsed=0;m.t=105;m.score=0;m.ended=false;
        resetTree(m);
      }
      function finish(m,won,message){
        m.ended=true;
        api.finish(won,message);
      }
      function action(name){
        const m=api.state;
        if(name==='restart'){reset(m);return;}
        if(m.ended)return;
        if(name==='inspect'){
          const target=targets[m.tree];
          if(m.alive.every((v,i)=>v===target[i])){
            m.score+=20;api.addScore(20);api.beep(620);
            m.tree++;
            if(m.tree===targets.length){finish(m,true,'Three exhibition bonsai shaped with care. The atelier is yours!');return;}
            resetTree(m);m.note='Beautiful form. The next specimen needs a new silhouette.';
          }else{
            m.misses++;api.beep(170);resetTree(m);
            m.note='That silhouette missed the brief. This tree has been reset.';
            if(m.misses>=3)finish(m,false,'Three exhibition pieces missed their silhouette. Return to the pruning bench.');
          }
          return;
        }
        if(name.startsWith('cut')){
          const i=Number(name.slice(3));
          if(Number.isInteger(i)&&i>=0&&i<5&&m.alive[i]){
            m.alive[i]=false;m.note=names[i]+' branch pruned.';
          }
        }
      }
      function drawTree(a,cx,alive,scale,ghost){
        const ink=ghost?'#d5cda0':'#b9e3a4';
        const trunk=ghost?'#a9a17d':'#d5a66b';
        a.L(cx,330,cx,205,trunk,7*scale);
        for(let i=0;i<5;i++){
          if(!alive[i])continue;
          const p=points[i];
          a.L(cx,Math.min(326,p[1]+35),cx+(p[2]-90)*scale, p[3],ink,4*scale);
          a.O(cx+(p[2]-90)*scale,p[3],4*scale,ink);
        }
        a.O(cx,198,5*scale,ink);
      }
      return {
        init(){
          reset(api.state);
          api.controls([
            ['CUT LOWER LEFT','cut0',true],
            ['CUT UPPER LEFT','cut1',true],
            ['CUT CROWN','cut2',true],
            ['CUT UPPER RIGHT','cut3',true],
            ['CUT LOWER RIGHT','cut4',true],
            ['INSPECT','inspect',true],
            ['RESTART','restart']
          ]);
        },
        action,
        update(dt){
          const m=api.state;
          if(m.ended)return;
          m.elapsed+=Math.min(.1,Math.max(0,dt));
          m.t=Math.max(0,105-m.elapsed);
          if(m.t<=0)finish(m,false,'The exhibition clock ran out before the trees were ready.');
        },
        draw(){
          const m=api.state,a=api.art;
          a.base('#172820');a.R(0,0,360,450,'#172820');
          a.T('POCKET BONSAI ATELIER',180,28,17,'#f0dba7');
          a.T('SPECIMEN '+Math.min(m.tree+1,3)+' / 3',180,52,11,'#a8d6a1');
          a.T(specimens[Math.min(m.tree,2)],180,78,12,'#f5e9c9');
          a.R(17,100,156,250,'#263c30',10);a.R(187,100,156,250,'#263c30',10);
          a.T('EXHIBITION FORM',95,122,9,'#d7c99d');
          a.T('YOUR TREE',265,122,9,'#d7c99d');
          drawTree(a,95,targets[Math.min(m.tree,2)],.78,true);
          drawTree(a,265,m.alive,.78,false);
          a.T('CUT ONLY WHAT IS MISSING',180,374,10,'#d5cda0');
          a.T('MISSES  '+m.misses+' / 3',180,397,11,'#e6b38a');
          a.R(28,414,304,7,'#354b3b',4);
          a.R(28,414,304*Math.min(1,m.elapsed/105),7,'#a8d6a1',4);
          a.T(m.note,180,439,9,'#d6dfd0');
        }
      };
    }
  );
})();
