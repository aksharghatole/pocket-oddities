/* Pocket Watercolor Mixer — recreate three pigments by balancing red, yellow and blue washes. */
(() => {
  'use strict';
  const recipes=[
    {name:'CITRUS SUNSET',mix:[4,3,0],hint:'A warm orange needs red and yellow.'},
    {name:'LAGOON GLASS',mix:[0,3,4],hint:'Build a cool teal from yellow and blue.'},
    {name:'VIOLET DUSK',mix:[3,0,4],hint:'A deep violet needs red and blue.'}
  ];
  const labels=['RED','YELLOW','BLUE'];
  const colors=['#ef7777','#f2d45d','#78a9e8'];
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  function pigmentColor(mix){
    const [r,y,b]=mix;
    const channel=v=>Math.round(clamp(v,0,255));
    // A small subtractive-pigment model: each wash absorbs selected light channels.
    return 'rgb('+channel(255-b*38-y*5)+','+channel(255-r*26-b*16)+','+channel(255-r*25-y*24)+')';
  }
  window.PocketOddities.register(
    ['Pocket Watercolor Mixer','puzzle','🎨','Blend red, yellow and blue watercolor washes to recreate three gallery swatches.','Use the six pigment buttons to add or remove drops (0–4). Compare your wash with the reference swatch, then submit. Match all three recipes for 60 points. Three incorrect submissions end the session.'],
    api=>{
      const {base,R,O,S,T}=api.art,c=api.colors;
      function reset(){
        Object.assign(api.state,{score:0,round:0,mix:[0,0,0],misses:0,elapsed:0,t:120,ended:false,feedback:'',note:'Add pigment drops, then compare your wash.'});
      }
      function submit(){
        const s=api.state;if(s.ended)return;
        const recipe=recipes[s.round];
        if(s.mix.every((v,i)=>v===recipe.mix[i])){
          api.addScore(20);api.beep(560+s.round*70);s.feedback='MATCHED · +20';
          s.round++;
          if(s.round===recipes.length){api.finish(true,'All three gallery swatches recreated. A perfect palette!');return;}
          s.mix=[0,0,0];s.note=recipes[s.round].hint;
        }else{
          s.misses++;s.feedback='NOT QUITE · '+s.misses+'/3';api.beep(160);
          if(s.misses>=3)api.finish(false,'Three mixes missed the reference. Clean the palette and try again.');
        }
      }
      function act(name){
        const s=api.state;if(name==='restart'){reset();return;}if(s.ended)return;
        if(name==='submit'){submit();return;}
        const match=name.match(/^(red|yellow|blue)-(up|down)$/);
        if(!match)return;
        const index=labels.findIndex(label=>label.toLowerCase()===match[1]);
        s.mix[index]=clamp(s.mix[index]+(match[2]==='up'?1:-1),0,4);
        s.feedback='';
      }
      return{
        init(){
          reset();
          api.controls([
            ['RED +','red-up'],['RED −','red-down'],
            ['YELLOW +','yellow-up'],['YELLOW −','yellow-down'],
            ['BLUE +','blue-up'],['BLUE −','blue-down'],
            ['MATCH SWATCH','submit',true],['RESTART','restart']
          ]);
        },
        action:act,
        tap(x,y){
          if(y<330||y>420)return;
          const column=clamp(Math.floor(x/120),0,2);
          act(labels[column].toLowerCase()+(y<375?'-up':'-down'));
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);s.t=Math.max(0,120-s.elapsed);
          if(s.t<=0)api.finish(false,'The gallery closed before the final swatch was mixed.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The gallery closed before the final swatch was mixed.');},
        draw(){
          const s=api.state,recipe=recipes[Math.min(s.round,recipes.length-1)];
          base('#20283a');
          T('WATERCOLOR MIXER',180,32,21,c.yellow);
          T('SWATCH '+Math.min(s.round+1,3)+' / 3  ·  MISSES '+s.misses+'/3',180,59,11,c.mint);
          T(recipe.name,180,91,15,c.white);
          R(27,115,132,105,'#35445a',12);
          R(201,115,132,105,'#35445a',12);
          T('REFERENCE',93,133,9,c.muted);T('YOUR WASH',267,133,9,c.muted);
          R(42,148,102,57,pigmentColor(recipe.mix),8);
          R(216,148,102,57,pigmentColor(s.mix),8);
          S(93,176,30,'#ffffff55',1);S(267,176,30,'#ffffff55',1);
          T('PIGMENT DROPS',180,250,11,c.mint);
          for(let i=0;i<3;i++){
            const x=68+i*112;
            O(x,291,22,colors[i]);
            T(labels[i],x,328,10,c.white);
            T(String(s.mix[i])+' / 4',x,350,13,c.yellow);
            R(x-22,365,44,5,'#536178',3);
            R(x-22,365,44*s.mix[i]/4,5,colors[i],3);
          }
          R(24,389,312,34,'#35445a',8);
          T(s.feedback||s.note,180,411,9,s.feedback.startsWith('NOT')?c.pink:c.white);
          T('TIME '+Math.ceil(s.t)+'s  ·  SCORE '+s.score,180,445,12,c.yellow);
        }
      };
    }
  );
})();
