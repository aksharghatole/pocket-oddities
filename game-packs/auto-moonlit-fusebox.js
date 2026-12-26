/* Moonlit Fusebox — extinguish the borrowed lanterns with linked switches. */
(()=>{'use strict';window.PocketOddities.register(
 ['Moonlit Fusebox','puzzle','🔆','A curious fusebox links each switch to nearby lanterns. Find the switch pattern that turns the whole night dark.','Tap a lantern switch: it flips that lamp and its up, down, left, and right neighbors. Turn every lamp dark to clear a board. Solve three fuseboxes; each has a move budget.'],
 api=>{
  const{base,R,O,S,T}=api.art;
  const boards=[
   {moves:[0,5,10,15],budget:6},
   {moves:[1,2,4,7,8,11],budget:8},
   {moves:[0,2,5,6,9,11,12,14],budget:10}
  ];
  const X=44,Y=91,C=68,N=4;
  function flip(lamps,cell){
   const x=cell%N,y=Math.floor(cell/N);
   for(const[dx,dy]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){
    const nx=x+dx,ny=y+dy;
    if(nx>=0&&nx<N&&ny>=0&&ny<N){const i=ny*N+nx;lamps[i]=!lamps[i];}
   }
  }
  function reset(s){
   s.lamps=Array(16).fill(false);
   for(const i of boards[s.board].moves)flip(s.lamps,i);
   s.moves=0;s.note='Each switch flips a plus-shaped group of lamps.';
  }
  function tap(x,y){
   const s=api.state;if(s.ended)return;
   const col=Math.floor((x-X)/C),row=Math.floor((y-Y)/C);
   if(col<0||col>=N||row<0||row>=N)return;
   flip(s.lamps,row*N+col);s.moves++;api.beep(260+(s.moves%5)*65);
   if(s.lamps.every(lit=>!lit)){
    api.addScore(20+(boards[s.board].budget-s.moves)*5);
    if(s.board===boards.length-1){api.finish(true,'Every lantern is dark. The moths can sleep.');return;}
    s.board++;reset(s);s.note='Fusebox solved. A trickier pattern awaits.';
   }else{
    s.note=s.lamps.filter(Boolean).length+' lamps still glowing · '+Math.max(0,boards[s.board].budget-s.moves)+' moves left';
    if(s.moves>=boards[s.board].budget)api.finish(false,'The fusebox timed out its switches. Reset and try a new pattern.');
   }
  }
  return{
   init(){const s=api.state;s.t=150;s.board=0;reset(s);api.controls([]);},
   tap,
   action(name){if(name==='restart'){const s=api.state;s.board=0;reset(s);}},
   timeout(){if(!api.state.ended)api.finish(false,'The moon set before the lanterns went dark.');},
   draw(){
    const s=api.state,b=boards[s.board];base('#111b2c');
    for(let i=0;i<24;i++){const x=(i*79+17)%360,y=(i*47+23)%450;O(x,y,i%3===0?1.5:1,'#b7c5d866');}
    T('MOONLIT FUSEBOX',180,28,22,'#e9e2ce');
    T('BOX '+(s.board+1)+' / 3   ·   '+(b.budget-s.moves)+' MOVES',180,57,11,'#e4c885');
    for(let row=0;row<N;row++)for(let col=0;col<N;col++){
     const i=row*N+col,x=X+col*C,y=Y+row*C,on=s.lamps[i];
     R(x+2,y+2,C-4,C-4,on?'#394b64':'#202d40',10);
     if(on){
      O(x+C/2,y+C/2+2,24,'#111a29');O(x+C/2,y+C/2,21,'#f3d98a');
      O(x+C/2-6,y+C/2-6,5,'#fff1bd');S(x+C/2,y+C/2,27,'#ffe8a3',1);
     }else{
      O(x+C/2,y+C/2,17,'#192638');S(x+C/2,y+C/2,18,'#536881',2);
      T('·',x+C/2,y+C/2+5,20,'#71849b');
     }
    }
    R(40,378,280,38,'#202d40',10);
    T(s.lamps.filter(Boolean).length+' / 16 lamps glowing',180,397,14,'#d4dfec');
    T(s.note,180,439,10,'#f3e9d1');
   }
  };
 });})();
