/* Pocket Dark Pattern Detox — escape six manipulative screens with your attention intact. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Dark Pattern Detox',
    'weird',
    '🧼',
    'Escape a parade of shameless popups by finding the honest choice, then turn off the one sneaky pre-checked extra.',
    'Read the goal, then tap the choice that actually follows it. Ignore loud upgrade buttons and guilt copy. In the add-on screen, switch the pre-checked extra off before continuing. Clear six screens before the timer ends; three wrong choices lose.'
  ], api => {
    const {base,R,O,L,T,panel}=api.art;
    const U=api.colors;
    const optionX=48,optionW=264,optionH=42;
    const screens=[
      {brand:'COOKIE CIRCUS',goal:'KEEP ONLY ESSENTIAL COOKIES',headline:'Your privacy matters to us!',options:[
        {label:'ACCEPT ALL',y:228,loud:true},
        {label:'ESSENTIAL ONLY',y:281,good:true},
        {label:'CUSTOMIZE',y:334}
      ]},
      {brand:'STREAMY PLUS',goal:'STAY ON THE FREE PLAN',headline:'Unlock a world of more!',options:[
        {label:'UPGRADE FOR 50% OFF',y:260,loud:true},
        {label:'STAY ON BASIC',y:317,good:true}
      ]},
      {brand:'DAILY DOSE',goal:'SKIP THE NEWSLETTER',headline:'Our emails are actually fun.',options:[
        {label:'SEND ME OFFERS',y:260,loud:true},
        {label:'NO THANKS',y:317,good:true}
      ]},
      {brand:'TRIAL CONTROL',goal:'END THE TRIAL TODAY',headline:'You will lose your streak!',options:[
        {label:'PAUSE BILLING',y:260,loud:true},
        {label:'CANCEL MY TRIAL',y:317,good:true}
      ]},
      {brand:'CHECKOUT EXTRAS',goal:'BUY WITHOUT OPTIONAL COVERAGE',headline:'A little extra peace of mind?',addon:true},
      {brand:'ONE LAST THING',goal:'CONFIRM CANCELLATION',headline:'We will miss you so much.',options:[
        {label:'TAKE A DISCOUNT',y:260,loud:true},
        {label:'YES, CANCEL',y:317,good:true}
      ]}
    ];
    const state=()=>api.state;
    const inside=(x,y,r)=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;
    function wrong(message){
      const s=state();
      s.misses++;s.note=message;
      api.beep(155);
      if(s.misses>=3)api.finish(false,'Three detours. The dark patterns kept you here.');
    }
    function next(){
      const s=state();
      s.round++;api.addScore(1);api.beep(500+s.round*34);
      s.note=s.round===screens.length?'All six screens escaped!':'Good choice. The next screen is even less honest.';
      if(s.round===screens.length)api.finish(true,'Six screens escaped. Your attention belongs to you.');
    }
    function choose(x,y){
      const s=state();
      if(s.ended)return;
      const screen=screens[s.round];
      if(screen.addon){
        const toggle={x:48,y:252,w:264,h:50};
        const submit={x:48,y:318,w:264,h:48};
        if(inside(x,y,toggle)){
          s.addonOff=!s.addonOff;
          s.note=s.addonOff?'Optional coverage switched off.':'They sneaked it back on.';
          api.beep(s.addonOff?420:190);
          return;
        }
        if(inside(x,y,submit)){
          if(s.addonOff)next();
          else wrong('That extra is still selected. Switch it off first.');
        }
        return;
      }
      const hit=screen.options.find(option=>inside(x,y,{x:optionX,y:option.y,w:optionW,h:optionH}));
      if(!hit)return;
      if(hit.good)next();
      else wrong(hit.loud?'Big button, wrong goal. Read the task again.':'That choice did not match your goal.');
    }
    return {
      init(){
        const s=state();
        s.t=42;s.round=0;s.misses=0;s.addonOff=false;
        s.note='Follow the goal, not the loudest button.';
        api.controls([]);
      },
      tap(x,y){choose(x,y);},
      timeout(){api.finish(false,'The timer ran out before you escaped the screens.');},
      draw(){
        const s=state();if(!s)return;
        const screen=screens[Math.min(s.round,screens.length-1)];
        base('#171a2b');
        for(let i=0;i<18;i++)O((i*91+23)%360,(i*127+41)%450,(i%3)+.7,'#c8ccff12');
        R(18,15,324,420,'#e8e5dd',26);
        R(28,25,304,31,'#20283b',9);
        O(44,40,4,U.mint);T('BROWSER SETTINGS',61,40,10,U.white,'left');
        T('✕',319,40,16,U.pink);
        R(34,67,292,45,'#2d3550',10);
        T('GOAL  '+screen.goal,180,89,10,U.yellow);
        R(34,120,292,260,'#fffdf8',15);
        T(screen.brand,180,145,11,'#778197');
        T(screen.headline,180,177,14,'#263047');
        if(screen.addon){
          R(48,252,264,50,s.addonOff?'#f1f3f6':'#fff0d0',10);
          R(58,263,28,28,s.addonOff?'#8993a7':U.mint,8);
          if(!s.addonOff)T('✓',72,277,18,'#17202d');
          T('ADD DELIVERY COVERAGE',201,269,10,'#253047');
          T(s.addonOff?'NOT SELECTED':'+$6.00  SELECTED',201,287,10,s.addonOff?'#778197':'#b6503d');
          R(48,318,264,48,'#27314a',10);
          T('CONTINUE WITHOUT IT',180,342,11,U.white);
        }else{
          for(const option of screen.options){
            const loud=Boolean(option.loud);
            R(optionX,option.y,optionW,optionH,loud?'#29364f':'#f0f1f3',10);
            if(loud)O(67,option.y+21,4,U.yellow);
            T(option.label,180,option.y+21,11,loud?U.white:'#364157');
          }
        }
        panel(30,389,300,43,'#2d3550');
        T('MISCLICKS  '+s.misses+' / 3',180,401,11,s.misses?U.pink:U.mint);
        T(s.note,180,419,9,U.white);
      }
    };
  });
})();
