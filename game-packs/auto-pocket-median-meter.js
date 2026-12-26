(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Median Meter','puzzle','📏',
    'Find the middle value of each measurement sample.',
    'Tap the median of the five readings. Imagine sorting them from smallest to largest and choose the middle reading. Finish four samples before making three errors.'
  ], api => {
    const samples = [[8,2,6,1,9],[12,19,14,10,17],[5,11,3,8,7],[24,16,21,13,18]];
    const {base,R,T}=api.art;
    function choose(i){
      const s=api.state;
      if(s.ended || i<0 || i>=5)return;
      const row=samples[s.round], median=row.slice().sort((a,b)=>a-b)[2];
      if(row[i]!==median){
        s.errors++;s.note='Not the middle reading.';api.beep(180);
        if(s.errors>=3)api.finish(false,'Three incorrect readings.');
        return;
      }
      api.addScore(15);api.beep(620);
      if(s.round===samples.length-1){api.finish(true,'All samples measured!');return;}
      s.round++;s.note='Correct. Find the next median.';
    }
    return {
      init(){const s=api.state;s.round=0;s.errors=0;s.note='Choose the middle reading.';},
      tap(x,y){
        if(x<20||x>=340||y<120||y>=375)return;
        const col=Math.floor((x-20)/160),row=Math.floor((y-120)/85),i=row*2+col;
        if(i<5 && x<20+col*160+148 && y<120+row*85+74)choose(i);
      },
      draw(){
        const s=api.state;
        base('#263448');
        T('POCKET MEDIAN METER',180,30,18,'#ffe1a1');
        T('SAMPLE '+(s.round+1)+'/4  ·  ERRORS '+s.errors+'/3',180,59,12,'#c7dbe7');
        T('SELECT THE MIDDLE VALUE',180,91,13,'#a1dccc');
        samples[s.round].forEach((v,i)=>{
          const x=20+(i%2)*160,y=120+Math.floor(i/2)*85;
          R(x,y,148,74,'#405a72',10);
          T(String(v),x+74,y+37,25,'#ffffff');
        });
        T(s.note,180,418,13,'#ffe1a1');
      }
    };
  });
})();
