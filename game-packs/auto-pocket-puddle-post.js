/* Pocket Puddle Post — route each rain letter through a branching gutter. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Puddle Post','puzzle','💧','Send tiny rain letters through the right gutter forks before they reach the pond.','At each fork, read the destination lane and tap LEFT, CENTER, or RIGHT. The gutter shifts after every turn. Deliver five letters; three wrong forks flood the postbox.'],
  api=>{
   const {base,R,O,L,T}=api.art;
   const cards=[
    {to:2,wind:1},{to:0,wind:-1},{to:1,wind:0},{to:2,wind:-1},{to:0,wind:1}
   ];
   const choices=['left','center','right'],labels=['LEFT','CENTER','RIGHT'];
   const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
   function init(){
    const m=api.state;m.card=0;m.lane=1;m.misses=0;m.phase='route';m.note='Follow the destination arrow.';
    api.controls([['LEFT','left'],['CENTER','center',true],['RIGHT','right']]);
   }
   function action(name){
    const m=api.state;if(m.phase!=='route')return;
    const turn={left:-1,center:0,right:1}[name];if(turn===undefined)return;
    const c=cards[m.card];m.lane=clamp(m.lane+turn+c.wind,0,2);
    if(m.lane===c.to){api.addScore();m.note='Delivered!';}
    else{m.misses++;m.note='Missed the letterbox.';}
    m.card++;
    if(m.misses>=3){m.phase='done';api.finish(false,'The pond got three letters. The postbox is soaked.');}
    else if(m.card===cards.length){m.phase='done';api.finish(true,'Every rain letter found its puddle-side address.');}
    else{m.lane=1;}
   }
   return {
    init,action,
    tap(x,y){if(y>=350&&y<=445)action(x<120?'left':x>240?'right':'center');},
    draw(){
     const m=api.state,c=cards[Math.min(m.card,cards.length-1)];
     base('#173448');T('POCKET PUDDLE POST',180,36,20,'#e6f8ff');
     T('LETTER '+Math.min(m.card+1,cards.length)+' / 5     FLOODS '+m.misses+'/3',180,64,11,'#a9d7e3');
     R(40,84,280,250,'#21475b',20);
     O(180,112,15,'#75d6e8');L(180,128,180,160,'#9bd8e4',4);
     const xs=[87,180,273],ys=[208,254,208];
     L(180,160,xs[c.to],ys[c.to]-16,'#f3d477',4);
     xs.forEach((x,i)=>{L(x,ys[i],x,ys[i]+29,'#7da6b4',4);O(x,ys[i],16,i===c.to?'#f3d477':'#426779');T(labels[i][0],x,ys[i]+5,12,'#173448');});
     T('DESTINATION '+labels[c.to],180,310,12,'#fff0d2');
     T('CROSSWIND '+(c.wind<0?'←':c.wind>0?'→':'CALM'),180,333,10,'#abd9e5');
     [['LEFT',75],['CENTER',180],['RIGHT',285]].forEach(([s,x])=>{R(x-43,371,86,46,'#315b70',11);T(s,x,400,12,'#e6f8ff');});
     T(m.note,180,438,10,'#bfe0e8');
    }
   };
  }
 );
})();