/* Pocket Bonsai Pruner — shape three miniature trees by removing only problem shoots. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Bonsai Pruner','puzzle','🌳','Prune three miniature trees by spotting crossing, drooping and inward-growing shoots.','Study each branch label. Cut exactly the CROSSING, DROOPING and INWARD shoots; preserve healthy growth. Choose CUT 1–7 for the branch number. Three damaged trees end the session.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const trees=[
        {name:'MAPLE',traits:['UPWARD','CROSSING','HEALTHY','DROOPING','HEALTHY','INWARD','OUTWARD'],targets:[1,3,5]},
        {name:'JUNIPER',traits:['INWARD','HEALTHY','DROOPING','UPWARD','CROSSING','OUTWARD','HEALTHY'],targets:[0,2,4]},
        {name:'PINE',traits:['HEALTHY','CROSSING','INWARD','OUTWARD','DROOPING','UPWARD','HEALTHY'],targets:[1,2,4]}
      ];
      const branches=[
        [105,182,75,143],[145,158,116,119],[175,145,175,91],[215,158,244,119],
        [255,182,285,143],[133,222,92,209],[227,222,268,209]
      ];
      function reset(s){s.tree=0;s.cut=0;s.mistakes=0;s.timer=100;s.t=100;s.score=0;s.removed=[];s.note='Find the three problem shoots.';s.ended=false;}
      function choose(s,index){
        if(s.ended)return;
        const tree=trees[s.tree];
        if(s.removed.includes(index)){s.note='That branch is already pruned.';return;}
        if(!tree.targets.includes(index)){
          s.mistakes++;s.note='Healthy growth removed! '+s.mistakes+'/3 damaged trees';api.beep(150);
          if(s.mistakes>=3)api.finish(false,'Too much healthy growth was lost. The bonsai cannot recover.');
          return;
        }
        s.removed.push(index);s.cut++;api.addScore(25);api.beep(520+s.cut*55);
        if(s.cut===3){
          s.tree++;
          if(s.tree===trees.length){api.finish(true,'Three balanced bonsai are ready for the exhibition.');return;}
          s.cut=0;s.removed=[];s.note=trees[s.tree].name+' is on the bench. Inspect its branches.';
        }else s.note='Clean cut. '+(3-s.cut)+' problem shoots remain.';
      }
      return {
        init(){const s=api.state;reset(s);api.controls([['CUT 1','branch-1',true],['CUT 2','branch-2',true],['CUT 3','branch-3',true],['CUT 4','branch-4',true],['CUT 5','branch-5',true],['CUT 6','branch-6',true],['CUT 7','branch-7',true],['RESTART','restart']]);},
        action(name){const s=api.state;if(name==='restart'){reset(s);return;}const m=/^branch-([1-7])$/.exec(name);if(m)choose(s,Number(m[1])-1);},
        tap(x,y){const s=api.state;if(y<105||y>300)return;let best=-1,distance=Infinity;branches.forEach(([x1,y1,x2,y2],i)=>{const d=Math.hypot(x-(x1+x2)/2,y-(y1+y2)/2);if(d<distance){distance=d;best=i;}});if(distance<48)choose(s,best);},
        update(dt){const s=api.state;if(s.ended)return;s.timer=Math.max(0,s.timer-dt);if(s.timer===0)api.finish(false,'The exhibition opened before the pruning was complete.');},
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The exhibition opened before the pruning was complete.');},
        draw(){
          const s=api.state,tree=trees[Math.min(s.tree,2)];
          base('#1d302c');R(0,0,360,450,'#1d302c');
          T('POCKET BONSAI PRUNER',180,29,18,'#f3e6c8');
          T('TREE '+(s.tree+1)+'/3 · '+tree.name,180,57,12,'#a9d8b9');
          T('CUTS '+s.cut+'/3 · DAMAGE '+s.mistakes+'/3',180,78,10,'#f1c18e');
          R(28,95,304,245,'#2c493c',15);R(163,270,34,43,'#8a6444',5);
          L(180,283,180,144,'#9b744d',11);
          for(let i=0;i<branches.length;i++){
            if(s.removed.includes(i))continue;
            const [x1,y1,x2,y2]=branches[i],trait=tree.traits[i];
            const target=tree.targets.includes(i);
            L(x1,y1,x2,y2,target?'#d9b77a':'#85b58b',target?5:4);
            O(x2,y2,5,target?'#f2d28c':'#a6cba0');
            T(String(i+1),x2,y2-13,10,'#fff3d8');
            T(trait,x2,y2+13,7,target?'#f4d79a':'#c5e0c8');
          }
          O(180,137,29,'#548b5d');O(160,151,21,'#6ca66e');O(202,151,21,'#6ca66e');
          R(35,351,290,38,'#294438',9);
          T('REMOVE: CROSSING · DROOPING · INWARD',180,375,10,'#f5e4c6');
          T('TIME '+Math.ceil(s.timer)+'s',180,414,11,'#f3d49f');
          T(s.note,180,440,9,'#cfe2d0');
        }
      };
    }
  );
})();
