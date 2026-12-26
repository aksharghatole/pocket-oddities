/* Pocket One Pixel Away — a proudly annoying pinpoint challenge. */
(()=>{'use strict';
window.PocketOddities.register([
  'Pocket One Pixel Away',
  'reflex',
  '🎯',
  'The friendly halo is a liar. Tap the tiny pin inside it, then chase eight pins before five misses or the clock gets you.',
  'Ignore the big halo: only the small bright pin scores. The pin jumps after every tap, even a miss. Land eight hits to win; five misses or the timer ending loses.'
],api=>{
  const {base,R,O,S,L,T}=api.art;
  const {mint,yellow,pink,white,muted}=api.colors;
  const pins=[
    {x:180,y:225,dx:-14,dy:0},
    {x:78,y:132,dx:13,dy:5},
    {x:286,y:166,dx:-12,dy:-8},
    {x:110,y:326,dx:10,dy:-9},
    {x:251,y:338,dx:0,dy:13},
    {x:61,y:250,dx:-12,dy:4},
    {x:302,y:296,dx:11,dy:7},
    {x:204,y:116,dx:-9,dy:-12}
  ];
  const state=()=>api.state;
  function movePin(){const s=state();s.pin=(s.pin+1)%pins.length}
  function strike(x,y){
    const s=state();if(!s||s.ended)return;
    const pin=pins[s.pin];
    const dx=x-pin.x,dy=y-pin.y;
    if(dx*dx+dy*dy<=64){
      s.hits++;api.addScore();api.beep(520+s.hits*18);
      s.note='Pinpoint! And now it has moved.';
      if(s.hits===8){api.finish(true,'Eight pinpricks landed. The halo has been defeated.');return;}
    }else{
      s.misses++;api.beep(155);s.note='Miss. Yes, the large halo really is bait.';
      if(s.misses>=5){api.finish(false,'Five misses. The halo won this round.');return;}
    }
    movePin();
  }
  return{
    init(){const s=state();s.t=38;s.pin=0;s.hits=0;s.misses=0;s.note='Tap the tiny pin. Not the ring.';api.controls([]);},
    tap(x,y){strike(x,y);},
    timeout(){api.finish(false,'The pin got away before eight clean hits.');},
    draw(){
      const s=state();if(!s)return;
      base('#111728');
      for(let y=106;y<420;y+=52)for(let x=26;x<350;x+=54)O(x+((y/52|0)%2)*20,y,1,'#53617a55');
      R(18,25,324,53,'#202a40',13);
      T('IGNORE THE FRIENDLY HALO',180,48,14,yellow);
      T('HITS '+s.hits+' / 8',95,97,13,mint);
      T('MISSES '+s.misses+' / 5',265,97,13,pink);
      const p=pins[s.pin],hx=p.x+p.dx,hy=p.y+p.dy;
      S(hx,hy,37,'#8fa4bf66',3);S(hx,hy,28,'#8fa4bfaa',2);
      L(hx-42,hy,hx-31,hy,'#9eb0c666',2);L(hx+31,hy,hx+42,hy,'#9eb0c666',2);
      L(hx,hy-42,hx,hy-31,'#9eb0c666',2);L(hx,hy+31,hx,hy+42,'#9eb0c666',2);
      S(p.x,p.y,13,'#f3d88cbb',2);
      O(p.x,p.y,5,white);O(p.x,p.y,2,'#ffffff');
      T('HALO = BAIT',hx,hy+55,10,muted);
      R(28,371,304,54,'#202a40',11);
      T(s.note,180,393,11,white);
      T('PIN DIAMETER: 16px  ·  TAP ANYWHERE',180,413,10,muted);
      T('ONE FINGER. NO MERCY.',180,449,10,pink);
    }
  };
});
})();