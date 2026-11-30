/* Pixel Picnic — read the row clues and stitch tiny pictures into a grid. */
(()=>{'use strict';window.PocketOddities.register(
 ['Pixel Picnic','puzzle','🧺','A quiet picnic puzzle: decode three tiny pictures from their row and column counts.','Tap a square to cycle blank → filled → empty-mark → blank. Numbers show the lengths of filled runs in each row and column. Mark every square correctly to reveal each picture.'],
 api=>{
  const{base,R,O,T}=api.art;
  const pictures=[
   {name:'BERRY BASKET',rows:['01110','11111','11111','01110','00100']},
   {name:'LITTLE KITE',rows:['00100','01110','11111','00100','00100']},
   {name:'CAMPFIRE',rows:['00100','01110','00100','11111','10101']}
  ];
  const X=76,Y=124,C=48,N=5;
  function runs(line){
   const out=[];let count=0;
   for(const ch of line){if(ch==='1')count++;else if(count){out.push(count);count=0;}}
   if(count)out.push(count);return out.length?out.join(' '):'0';
  }
  function rowClue(p,r){return runs(p.rows[r]);}
  function colClue(p,c){return runs(p.rows.map(row=>row[c]).join(''));}
  function next(s){
   const p=pictures[s.picture];s.marks=Array(N*N).fill(-1);s.moves=0;
   s.note='Use the clues to mark every square.';s.pictureName=p.name;
  }
  function tap(x,y){
   const s=api.state;if(s.ended)return;
   const col=Math.floor((x-X)/C),row=Math.floor((y-Y)/C);
   if(col<0||col>=N||row<0||row>=N)return;
   const i=row*N+col;
   s.marks[i]=s.marks[i]===-1?1:s.marks[i]===1?0:-1;
   s.moves++;api.beep(s.marks[i]===1?480:300);
   const p=pictures[s.picture],complete=s.marks.every((mark,index)=>mark===Number(p.rows[Math.floor(index/N)][index%N]));
   if(complete){
    api.addScore(20);
    if(s.picture===pictures.length-1){api.finish(true,'Three little pictures, all solved. Picnic time!');return;}
    s.picture++;next(s);s.note='Picture complete! A new set of clues is waiting.';
   }else s.note='Picture '+(s.picture+1)+' / 3 · '+s.marks.filter(v=>v>=0).length+' / 25 marked';
  }
  return{
   init(){const s=api.state;s.t=180;s.picture=0;next(s);api.controls([]);},
   tap,
   action(name){if(name==='restart'){const s=api.state;s.picture=0;next(s);}},
   timeout(){if(!api.state.ended)api.finish(false,'The picnic blanket was packed before the pictures were solved.');},
   draw(){
    const s=api.state,p=pictures[s.picture];base('#182a2d');
    for(let y=0;y<450;y+=24)for(let x=0;x<360;x+=24)if((x/24+y/24)%2===0)R(x,y,24,24,'#ffffff04');
    T('PIXEL PICNIC',180,26,23,'#f5ebcc');
    T('PICTURE '+(s.picture+1)+' / 3   ·   '+p.name,180,55,10,'#abd2b8');
    R(70,78,250,38,'#284348',10);
    for(let c=0;c<N;c++)T(colClue(p,c),X+c*C+C/2,99,11,'#f0d798');
    for(let r=0;r<N;r++)T(rowClue(p,r),55,Y+r*C+C/2+4,12,'#f0d798');
    for(let r=0;r<N;r++)for(let c=0;c<N;c++){
     const i=r*N+c,x=X+c*C,y=Y+r*C,mark=s.marks[i];
     R(x+1,y+1,C-2,C-2,(r+c)%2?'#304b4a':'#385554',4);
     if(mark===1){
      R(x+7,y+7,C-14,C-14,'#f1d18a',4);
      O(x+C/2,y+C/2,8,'#b75e56');O(x+C/2-3,y+C/2-3,2,'#ffe4a8');
     }else if(mark===0){T('×',x+C/2,y+C/2+7,23,'#8da8a0');}
    }
    R(76,375,240,34,'#284348',10);
    T('ROW / COLUMN NUMBERS = RUN LENGTHS',196,397,9,'#dce7d0');
    T(s.note,180,439,10,'#f6edda');
   }
  };
 });})();
