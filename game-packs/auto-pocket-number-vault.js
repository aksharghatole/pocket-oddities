(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Number Vault','strategy','🔐',
    'Crack a vault using higher and lower clues.',
    'Tap a number to guess the vault code. The vault tells you whether the code is higher or lower. Open three vaults before running out of guesses in any vault.'
  ],api=>{
    const vaults=[{code:6,max:9,tries:4},{code:11,max:16,tries:5},{code:19,max:25,tries:5}];
    const {base,R,T}=api.art;
    function cell(n,max){
      const cols=5,rows=Math.ceil(max/cols),h=Math.min(52,210/rows);
      return [20+(n-1)%cols*64,112+Math.floor((n-1)/cols)*h,64,h];
    }
    return {
      init(){Object.assign(api.state,{round:0,low:1,high:9,guesses:0,note:'Choose your first guess.'});},
      tap(x,y){
        const s=api.state;if(s.ended)return;
        const v=vaults[s.round];
        let n=0;
        for(let i=1;i<=v.max;i++){
          const [a,b,w,h]=cell(i,v.max);
          if(x>=a&&x<a+w&&y>=b&&y<b+h){n=i;break;}
        }
        if(!n||n<s.low||n>s.high)return;
        s.guesses++;
        if(n===v.code){
          api.addScore(20);api.beep(620);
          if(s.round===2){api.finish(true,'All vaults opened!');return;}
          s.round++;s.low=1;s.high=vaults[s.round].max;s.guesses=0;s.note='New vault ready.';return;
        }
        if(n<v.code){s.low=n+1;s.note='Higher than '+n+'.';}
        else{s.high=n-1;s.note='Lower than '+n+'.';}
        api.beep(260);
        if(s.guesses>=v.tries)api.finish(false,'No guesses left.');
      },
      draw(){
        const s=api.state,v=vaults[s.round];
        base('#263146');T('POCKET NUMBER VAULT',180,28,17,'#ffe0a1');
        T('VAULT '+(s.round+1)+'/3 · GUESSES '+s.guesses+'/'+v.tries,180,54,12,'#d5e2eb');
        T('Possible: '+s.low+' – '+s.high,180,83,16,'#71d8c4');
        for(let n=1;n<=v.max;n++){
          const [x,y,w,h]=cell(n,v.max),active=n>=s.low&&n<=s.high;
          R(x+3,y+3,w-6,h-6,active?'#32796e':'#39485b',8);
          T(String(n),x+w/2,y+h/2,18,active?'#ffffff':'#8795a7');
        }
        T(s.note,180,410,16,'#ffe0a1');
      }
    };
  });
})();
