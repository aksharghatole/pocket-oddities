(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Euclid','puzzle','🧮',
    'Find the greatest common divisor using remainders.',
    'Divide the larger number by the smaller and choose the remainder. Replace the pair with the smaller number and remainder. Reach zero on three pairs before three errors.'
  ],api=>{
    const pairs=[[48,18],[35,15],[56,24]];
    const {base,R,T}=api.art;
    function options(a,b){
      const rem=a%b;
      return [rem,(rem+1)%b,(rem+2)%b];
    }
    return {
      init(){Object.assign(api.state,{round:0,a:48,b:18,errors:0,note:'Choose the remainder.'});},
      tap(x,y){
        const s=api.state;
        if(s.ended||x<20||x>=340||y<300||y>=380)return;
        const n=options(s.a,s.b)[Math.floor((x-20)/(320/3))];
        if(n!==s.a%s.b){
          s.errors++;s.note='Use the remainder after division.';api.beep(180);
          if(s.errors>=3)api.finish(false,'Three incorrect remainders.');
          return;
        }
        api.addScore(10);api.beep(620);
        if(n===0){
          const gcd=s.b;
          s.round++;
          if(s.round===pairs.length){api.finish(true,'All three divisors found!');return;}
          [s.a,s.b]=pairs[s.round];s.note='Previous GCD: '+gcd;
        }else{
          [s.a,s.b]=[s.b,n];s.note='Continue with the new pair.';
        }
      },
      draw(){
        const s=api.state;
        base('#273148');
        T('POCKET EUCLID',180,30,17,'#ffe0a1');
        T('PAIR '+Math.min(s.round+1,3)+'/3 · ERRORS '+s.errors+'/3',180,58,12,'#d8e0f1');
        T('DIVIDE',180,108,15,'#a2e8db');
        R(35,128,290,70,'#40516b',10);
        T(s.a+' ÷ '+s.b,180,163,25,'#ffffff');
        T('What is the remainder?',180,245,17,'#ffe0a1');
        options(s.a,s.b).forEach((v,i)=>{
          const x=20+i*320/3;
          R(x+3,302,320/3-6,76,'#40516b',10);T(String(v),x+160/3,340,22,'#ffffff');
        });
        T(s.note,180,418,12,'#d8e0f1');
      }
    };
  });
})();
