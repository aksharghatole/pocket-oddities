/* Bento Balance — build compact lunch boxes from ingredient weights. */
(()=>{
 'use strict';
 window.PocketOddities.register(
  ['Bento Balance','puzzle','🍱','Pair ingredients to hit each lunchbox’s exact gram target without overfilling it.','Each order shows a target weight. Tap two ingredients whose grams add up exactly, then tap PACK. Make five balanced boxes before three wrong orders.'],
  api=>{
   const{base,R,O,T}=api.art;
   const orders=[
    {target:80,items:[['Edamame',25],['Pickle',30],['Rice',45],['Tofu',55]]},
    {target:95,items:[['Plum',40],['Nori',35],['Egg',55],['Carrot',60]]},
    {target:100,items:[['Sesame',45],['Bean',30],['Miso',55],['Pumpkin',70]]},
    {target:110,items:[['Rice',50],['Radish',35],['Tofu',60],['Mushroom',75]]},
    {target:125,items:[['Corn',65],['Plum',45],['Egg',60],['Noodle',80]]}
   ];
   function serve(){
    const s=api.state;if(s.ended)return;
    if(s.selected.length!==2){s.note='Choose exactly two ingredients first.';api.beep(190);return;}
    const meal=orders[s.order],sum=s.selected.reduce((n,i)=>n+meal.items[i][1],0);
    if(sum===meal.target){
     s.order++;s.selected=[];s.note='Balanced! Another lunchbox is ready.';api.addScore(35);api.beep(620+s.order*40);
     if(s.order>=orders.length)api.finish(true,'Five lunchboxes packed to the gram. Service is ready!');
    }else{
     s.misses++;s.selected=[];s.note=sum<meal.target?'Too light. Add a heartier pair next time.':'Too heavy. Find a lighter combination.';
     api.beep(160);if(s.misses>=3)api.finish(false,'Three lunchboxes missed their target weight.');
    }
   }
   return{
    init(){const s=api.state;s.t=90;s.order=0;s.misses=0;s.selected=[];s.note='Tap two ingredients, then PACK.';},
    tap(x,y){
     const s=api.state;if(s.ended)return;
     if(y>=350&&y<=418&&x>=86&&x<=274){serve();return;}
     const xs=[34,188],ys=[144,244];
     for(let row=0;row<2;row++)for(let col=0;col<2;col++){
      const idx=row*2+col;if(x>=xs[col]&&x<=xs[col]+138&&y>=ys[row]&&y<=ys[row]+82){
       const at=s.selected.indexOf(idx);
       if(at>=0)s.selected.splice(at,1);else if(s.selected.length<2)s.selected.push(idx);
       s.note=s.selected.length===2?'Ready to pack? Check the total.':'Choose one more ingredient.';
       api.beep(320+idx*55);return;
      }
     }
    },
    timeout(){if(!api.state.ended)api.finish(false,'The lunch rush ended before every box was packed.');},
    draw(){
     const s=api.state;base('#20252c');
     T('BENTO BALANCE',180,30,23,'#f5e9d2');
     T('BOX '+(s.order+1)+'/5    MISSES '+s.misses+'/3',180,57,11,'#c6d1c8');
     R(35,75,290,42,'#39454a',12);T('TARGET  '+orders[Math.min(s.order,4)].target+' g',180,96,17,'#f2c97b');
     T(s.note,180,130,10,'#d2dfd4');
     const meal=orders[Math.min(s.order,4)],xs=[34,188],ys=[144,244];
     for(let i=0;i<4;i++){
      const row=Math.floor(i/2),col=i%2,x=xs[col],y=ys[row],picked=s.selected.includes(i);
      R(x,y,138,82,picked?'#b6d48b':'#46554e',12);
      O(x+27,y+29,13,picked?'#fff0bb':'#ddae72');
      T(meal.items[i][0],x+82,y+27,13,picked?'#202a2d':'#f3ebd9');
      T(meal.items[i][1]+' g',x+82,y+53,12,picked?'#263638':'#c7d6cc');
     }
     R(88,356,184,56,'#d8895c',15);T('PACK',180,384,18,'#281f20');
     const total=s.selected.reduce((n,i)=>n+meal.items[i][1],0);
     T(s.selected.length===2?'SELECTED '+total+' g':'SELECT TWO ITEMS',180,431,10,'#e0e7dc');
    }
   };
  }
 );
})();