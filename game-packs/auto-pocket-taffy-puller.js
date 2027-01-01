/* Pocket Taffy Puller — alternate hand-pulls, stretch to the batch mark, then fold the candy. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Taffy Puller','reflex','🍬','Pull warm taffy evenly with alternating hands, then fold each batch at its target stretch.','Read the batch card. Alternate LEFT PULL and RIGHT PULL until the exact pull count is reached, then tap FOLD. A wrong hand or early fold wastes a batch; three mistakes or the timer ends the shift. RESET clears the current stretch without a penalty.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const batches=[
        {name:'VANILLA',pulls:4,start:'left',color:'#f4d9a0'},
        {name:'CITRUS',pulls:6,start:'right',color:'#f6bd62'},
        {name:'BERRY',pulls:8,start:'left',color:'#d98aab'}
      ];
      const controls=[
        ['◀ LEFT PULL','left',true],
        ['RIGHT PULL ▶','right',true],
        ['FOLD BATCH','fold',true],
        ['RESET STRETCH','reset',true]
      ];
      function reset(s){
        s.score=0;s.elapsed=0;s.ended=false;s.t=105;s.level=1;
        s.batch=0;s.pulls=0;s.nextHand='left';s.misses=0;
        s.note='Alternate hands, reach the mark, then fold.';
      }
      function miss(s,message){
        s.misses++;s.pulls=0;s.nextHand=batches[s.batch].start;
        s.note=message+' · '+s.misses+'/3 mistakes';
        api.beep(170);
        if(s.misses>=3)api.finish(false,'Three uneven batches. The taffy cooled before the shift was complete.');
      }
      function pull(s,hand){
        if(s.ended||s.batch>=batches.length)return;
        const batch=batches[s.batch];
        if(s.pulls>=batch.pulls)return;
        if(hand!==s.nextHand){miss(s,'Wrong hand — the pull lost its rhythm');return;}
        s.pulls++;
        s.nextHand=hand==='left'?'right':'left';
        s.note=s.pulls===batch.pulls?'Perfect stretch. Fold the batch!':'Even pull '+s.pulls+'/'+batch.pulls+'. Keep alternating.';
        api.beep(300+s.pulls*35);
      }
      function fold(s){
        if(s.ended||s.batch>=batches.length)return;
        const batch=batches[s.batch];
        if(s.pulls!==batch.pulls){miss(s,'Folded before the stretch mark');return;}
        api.addScore(20);s.batch++;s.level=s.batch+1;
        if(s.batch===batches.length){
          api.finish(true,'Three glossy batches folded perfectly. The taffy shop is ready!');
          return;
        }
        s.pulls=0;s.nextHand=batches[s.batch].start;
        s.note='Batch folded! '+batches[s.batch].name+' is on the hook.';
      }
      return {
        init(){const s=api.state;reset(s);api.controls(controls);},
        action(name){
          const s=api.state;if(s.ended)return;
          if(name==='left'||name==='right')pull(s,name);
          else if(name==='fold')fold(s);
          else if(name==='reset'){
            s.pulls=0;s.nextHand=batches[s.batch].start;
            s.note='Stretch reset. Start with the marked hand.';
          }
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.t=Math.max(0,s.t-dt);
          if(s.t===0)api.finish(false,'The taffy cooled before all three batches were folded.');
        },
        timeout(){const s=api.state;if(!s.ended)api.finish(false,'The taffy cooled before all three batches were folded.');},
        draw(){
          const s=api.state,batch=batches[Math.min(s.batch,batches.length-1)];
          base('#292238');
          R(0,0,360,450,'#292238');
          T('POCKET TAFFY PULLER',180,34,20,'#fff0c9');
          T('BATCH '+Math.min(s.batch+1,3)+' / 3  ·  '+batch.name,180,64,12,'#f6bd62');
          T('MISTAKES '+s.misses+'/3',180,84,10,'#f2a6a0');
          R(24,103,312,83,'#46334d',13);
          T('STRETCH MARK',180,123,10,'#d9c6e7');
          T(batch.pulls+' ALTERNATING PULLS',180,151,20,'#fff0c9');
          T('START WITH '+batch.start.toUpperCase()+' HAND',180,173,9,'#d9c6e7');
          R(24,205,312,125,'#46334d',14);
          // The taffy ribbon grows with each valid alternating pull.
          const width=54+Math.min(1,s.pulls/batch.pulls)*210;
          R(180-width/2,258,width,28,batch.color,14);
          O(180-width/2,272,15,batch.color);
          O(180+width/2,272,15,batch.color);
          L(180-width/2+8,267,180+width/2-8,267,'#fff0c9',2);
          T('PULLS '+s.pulls+' / '+batch.pulls,180,309,12,'#fff0c9');
          const leftReady=s.nextHand==='left'&&s.pulls<batch.pulls;
          const rightReady=s.nextHand==='right'&&s.pulls<batch.pulls;
          O(75,369,23,leftReady?'#f6bd62':'#8b7895');
          O(285,369,23,rightReady?'#f6bd62':'#8b7895');
          T('L',75,374,15,'#292238');T('R',285,374,15,'#292238');
          T('NEXT: '+(s.pulls===batch.pulls?'FOLD':s.nextHand.toUpperCase()+' HAND'),180,407,12,'#a8e0cf');
          T('SCORE '+s.score+'  ·  '+Math.ceil(s.t)+'s',180,430,11,'#fff0c9');
          T(s.note,180,446,9,'#d9c6e7');
        }
      };
    }
  );
})();
