(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Stack Post','puzzle','📮',
    'Route numbers through a postfix calculator.',
    'Tap number cards in order to push them onto the stack. Tap an operator to combine the top two values, left operand first. Reach the target with one value left. Three wrong submissions end the shift.'
  ],api=>{
    const rounds=[{nums:[2,3,4],target:14},{nums:[8,3,2],target:10},{nums:[5,2,3],target:9}];
    const {base,R,T}=api.art;
    function reset(s){s.next=0;s.stack=[];s.note='Push the next number.';}
    return {
      init(){const s=api.state;s.round=0;s.tries=3;reset(s);api.controls([['+','add'],['−','sub'],['×','mul'],['CHECK','check',true],['CLEAR','clear']]);},
      tap(x,y){
        const s=api.state;if(s.ended||y<135||y>=210)return;
        const i=Math.floor((x-30)/100),r=rounds[s.round];
        if(i!==s.next||i<0||i>=r.nums.length||x>=330)return;
        s.stack.push(r.nums[s.next++]);s.note='Number pushed.';
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='clear'){reset(s);return;}
        if(name==='check'){
          if(s.next!==3||s.stack.length!==1){s.note='Use all cards first.';return;}
          if(s.stack[0]!==rounds[s.round].target){
            s.tries--;api.beep(220);
            if(!s.tries){api.finish(false,'Shift ended.');return;}
            reset(s);s.note='Wrong target. Try again.';return;
          }
          api.addScore(20);api.beep(620);
          if(s.round===2){api.finish(true,'All targets reached.');return;}
          s.round++;reset(s);s.note='Target reached. Next parcel.';return;
        }
        if(!['add','sub','mul'].includes(name))return;
        if(s.stack.length<2){s.note='Push two numbers first.';return;}
        const b=s.stack.pop(),a=s.stack.pop();
        s.stack.push(name==='add'?a+b:name==='sub'?a-b:a*b);s.note='Values combined.';
      },
      draw(){
        const s=api.state,r=rounds[s.round];
        base('#253449');R(0,0,360,450,'#253449');
        T('POCKET STACK POST',180,28,17,'#f6d59b');
        T('PARCEL '+(s.round+1)+' / 3  ·  TRIES '+s.tries,180,53,11,'#c5dce3');
        T('TARGET '+r.target,180,95,18,'#f6d59b');
        r.nums.forEach((n,i)=>{
          const x=32+i*100;R(x,138,94,68,i<s.next?'#34485c':'#388475',8);
          T(String(n),x+47,172,22,'#ffffff');
        });
        T('STACK · TOP AT RIGHT',180,242,12,'#c5dce3');
        for(let i=0;i<3;i++){
          const x=32+i*100;R(x,260,94,62,'#40566d',8);
          T(i<s.stack.length?String(s.stack[i]):'·',x+47,291,18,'#f6d59b');
        }
        T(s.note,180,379,12,'#f6d59b');
      }
    };
  });
})();
