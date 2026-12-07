/* Pocket Bonsai Balance — prune the branch that is pulling each tree off-centre. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Bonsai Balance','strategy','🌳','Give five miniature trees a calmer silhouette with careful pruning.','Compare the left and right branch lengths. Tap the longer side to trim it, rebalance the canopy, and pass the shears to the next tree. Three bad cuts end the session.'],
  api => {
   const trees=[{l:6,r:3},{l:2,r:7},{l:5,r:3},{l:1,r:4},{l:8,r:3}];
   function cut(side){const s=api.state;if(!s.active||s.ended)return;
    if((trees[s.round].l>trees[s.round].r?0:1)===side){api.addScore(14);api.beep(540);s.round++;s.note='A cleaner silhouette. The little tree can breathe.';if(s.round===trees.length){s.active=false;api.finish(true,'Five canopies balanced. The garden is at peace.');}}
    else{s.misses++;s.note='That cut made the silhouette lean further.';api.beep(140);if(s.misses>=3){s.active=false;api.finish(false,'Three heavy cuts left the bonsai lopsided.');}}
   }
   return{
    init(){const s=api.state;s.round=0;s.misses=0;s.active=true;s.note='Trim the heavier side.';},
    tap(x,y){if(y<295||y>365)return;if(x<180)cut(0);else cut(1);},
    action(n){if(n==='prune-left')cut(0);if(n==='prune-right')cut(1);},
    timeout(){if(!api.state.ended)api.finish(false,'The gardener returned before the last tree was ready.');},
    draw(){const s=api.state,t=trees[Math.min(s.round,4)],a=api.art;a.base('#293b34');a.T('POCKET BONSAI BALANCE',180,28,14,'#f1dba4');a.T('TREE '+(s.round+1)+' / 5',180,54,10,'#c6e1ce');a.T('BAD CUTS '+s.misses+' / 3',180,76,9,s.misses===2?'#ff9b86':'#f0eee0');
     a.R(40,100,280,160,'#34483c',12);a.R(165,222,30,24,'#987457',4);a.R(176,166,8,59,'#bd9262',3);
     a.L(180,192,180-t.l*14,149,'#bd9262',4);a.L(180,192,180+t.r*14,149,'#bd9262',4);
     a.L(180-t.l*14,149,180-t.l*14-17,131,'#bd9262',3);a.L(180+t.r*14,149,180+t.r*14+15,130,'#bd9262',3);
     a.O(180,169,21,'#557c5b');a.O(180-t.l*12,148,17,'#648b61');a.O(180+t.r*12,148,17,'#648b61');
     a.L(56,224,304,224,'#718a70',2);a.R(38,286,138,65,'#a87951',9);a.R(184,286,138,65,'#a87951',9);
     a.T('PRUNE LEFT',107,316,11,'#fff0c8');a.T('PRUNE RIGHT',253,316,11,'#fff0c8');a.T('LEFT '+t.l+'   •   RIGHT '+t.r,180,247,10,'#ecdfbe');
     a.R(28,373,304,40,'#35473c',8);a.T(s.note,180,398,9,'#e5ead8');a.T('Tap one side of the tree',180,436,9,'#b6cec3');
    }
   };
  }
 );
})();
