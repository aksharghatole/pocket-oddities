/* Pocket Film Colorist — grade three scenes by matching their reference RGB balance. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Film Colorist','puzzle','🎞️','Color-grade three film frames by balancing red, green and blue channels to match each director’s reference look.','Read the reference values, adjust the RGB channels in five-point steps, and submit each frame. Match all three looks before the grading session ends.'],
    api => {
      const {base,R,T,O,panel}=api.art, U=api.colors;
      const scenes=[
        {name:'GOLDEN HOUR',r:70,g:55,b:40,tag:'Warm sunset · soft amber'},
        {name:'NEON ALLEY',r:45,g:35,b:80,tag:'Night city · electric violet'},
        {name:'ARCTIC DAWN',r:35,g:65,b:85,tag:'Cold morning · blue shadows'}
      ];
      function reset(s){
        s.scene=0;s.r=50;s.g=50;s.b=50;s.errors=0;s.remaining=110;
        s.note='Balance the RGB channels, then submit the frame.';
        s.score=0;s.elapsed=0;s.ended=false;
      }
      function init(){
        reset(api.state);
        api.controls([
          ['RED −','r-down',true],['RED +','r-up',true],
          ['GREEN −','g-down',true],['GREEN +','g-up',true],
          ['BLUE −','b-down',true],['BLUE +','b-up',true],
          ['SUBMIT FRAME','submit',true],['RESTART','restart']
        ]);
      }
      function action(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        const channels={r:['r-down','r-up'],g:['g-down','g-up'],b:['b-down','b-up']};
        for(const [key,pair] of Object.entries(channels)){
          if(name===pair[0]){s[key]=Math.max(0,s[key]-5);return;}
          if(name===pair[1]){s[key]=Math.min(100,s[key]+5);return;}
        }
        if(name!=='submit')return;
        const target=scenes[s.scene];
        if(s.r===target.r&&s.g===target.g&&s.b===target.b){
          api.addScore(20);api.beep(660);s.scene++;
          if(s.scene===scenes.length){api.finish(true,'Three frames, three perfect grades. The director loves the final cut!');return;}
          s.r=50;s.g=50;s.b=50;s.note='Grade approved. Load the next frame.';
        }else{
          s.errors++;api.beep(160);
          const gaps=[['RED',Math.abs(s.r-target.r)],['GREEN',Math.abs(s.g-target.g)],['BLUE',Math.abs(s.b-target.b)]].filter(x=>x[1]>0);
          s.note=gaps.map(x=>x[0]+' off by '+x[1]).join(' · ');
          if(s.errors>=3)api.finish(false,'Three frames missed the director’s look. Reset the grading desk and try again.');
        }
      }
      function update(dt){
        const s=api.state;if(s.ended)return;
        s.remaining=Math.max(0,s.remaining-Math.max(0,Math.min(.25,dt||0)));
        if(s.remaining<=0)api.finish(false,'The grading session ended before all three frames were approved.');
      }
      function draw(){
        const s=api.state;const target=scenes[Math.min(s.scene,2)];
        base('#171a2b');R(12,12,336,426,'#242b42',16);
        T('POCKET FILM COLORIST',180,38,18,U.yellow||'#f6d68b');
        T(s.ended?'SESSION COMPLETE':'FRAME '+Math.min(s.scene+1,3)+' / 3',180,66,12,U.white||'#fff');
        panel(26,86,308,58,'#343e5b');
        T(target.name,180,108,15,'#f2d6a0');T(target.tag,180,129,10,'#d4dcef');
        T('REF R'+target.r+' G'+target.g+' B'+target.b,180,153,10,'#ffffff');
        const rgb='rgb('+s.r+','+s.g+','+s.b+')';
        R(52,165,256,92,rgb,12);
        R(63,176,234,70,'rgba(255,255,255,.08)',8);
        T('LIVE GRADE',180,213,11,'#ffffff');
        const rows=[['RED',s.r,'#f17b7b'],['GREEN',s.g,'#79d69a'],['BLUE',s.b,'#79aef5']];
        rows.forEach((row,i)=>{
          const y=284+i*35;T(row[0],65,y,11,row[2]);
          R(112,y-7,154,10,'#46516d',5);R(112,y-7,154*row[1]/100,10,row[2],5);
          T(String(row[1]),290,y,12,'#ffffff');
        });
        T('MISSED '+s.errors+'/3   ·   '+Math.ceil(s.remaining)+'s LEFT',180,397,12,'#ffffff');
        T(s.note,180,429,9,s.errors?'#ffb1a7':'#d4dcef');
      }
      return {init,action,update,draw,timeout(){if(!api.state.ended)api.finish(false,'The grading session timed out.');}};
    }
  );
})();
