/* Pocket Scene Sleuth — compare two hand-drawn little worlds and spot their changes. */
(() => {
 'use strict';
 window.PocketOddities.register(
  ['Pocket Scene Sleuth','puzzle','🔎','Find the small changes hiding between two illustrated places.','Compare the paired harbor, market, and greenhouse scenes. Tap the three details that do not match in each pair. Find all nine before making three mistaken taps.'],
  api => {
   const art=api.art;
   const scenes=[
    {name:'MOONLIT HARBOR',spots:[{x:69,y:27},{x:252,y:31},{x:116,y:67}]},
    {name:'CLOSING MARKET',spots:[{x:70,y:28},{x:150,y:62},{x:247,y:101}]},
    {name:'QUIET GREENHOUSE',spots:[{x:123,y:45},{x:205,y:60},{x:250,y:98}]}
   ];
   function drawHarbor(y,side,found){
    art.R(28,y,304,132,'#24394d',8);art.R(29,y+74,302,57,'#375968',0);
    art.R(40,y+62,77,29,'#8b6570',2);art.R(44,y+51,27,40,'#ae7b6c',2);
    art.R(81,y+49,34,42,'#c19371',2);art.R(88,y+57,11,12,side?'#f3dc8a':'#34475b',1);
    art.R(232,y+39,38,57,'#e5d2b4',3);art.R(238,y+45,26,8,side?'#536d80':'#f2ce71',3);
    art.R(237,y+58,28,8,'#c5796b',2);art.R(237,y+71,28,8,'#c5796b',2);
    art.O(side?90:83,y+27,11,'#f0d99a');art.O(side?94:87,y+23,11,'#24394d');
    art.R(57,y+105,47,3,'#d5b98e',2);art.L(81,y+94,81,y+105,'#e5d7b4',2);
    art.L(82,y+95,94,y+102,'#f2e3c2',2);art.L(82,y+95,70,y+102,'#f2e3c2',2);
    art.O(46,y+18,1.5,'#d8e2e1');art.O(147,y+23,1.5,'#d8e2e1');art.O(181,y+40,1,'#d8e2e1');
    art.L(34,y+116,85,y+116,'#72939a',1);art.L(143,y+124,204,y+124,'#72939a',1);
    if(found[0])mark(28+69,y+27);if(found[1])mark(28+252,y+31);if(found[2])mark(28+116,y+67);
   }
   function drawMarket(y,side,found){
    art.R(28,y,304,132,'#f0d8ad',8);art.R(29,y+93,302,38,'#ad7a5d',0);
    art.R(51,y+34,124,67,'#e9b77b',3);art.R(58,y+44,108,47,'#46606a',2);
    art.R(52,y+33,122,13,'#b75957',2);art.R(65,y+34,12,12,'#f3d59d',1);art.R(93,y+34,12,12,'#f3d59d',1);art.R(121,y+34,12,12,'#f3d59d',1);art.R(149,y+34,12,12,'#f3d59d',1);
    art.R(126,y+54,49,19,'#f4dfb8',2);art.T(side?'MINT!':'MINT',150,y+68,8,'#70584d');
    art.O(73,y+27,17,'#b9d2bd');art.S(73,y+27,14,'#566f68',2);
    art.L(73,y+27,73,y+17,'#6c5247',2);art.L(73,y+27,side?63:83,y+27,'#6c5247',2);
    art.R(226,y+82,42,18,'#a86e5a',3);art.R(231,y+76,32,9,'#c88c72',3);
    art.O(240,y+73,6,'#e1b86f');art.O(255,y+71,5,'#d88973');art.L(246,y+80,246,y+68,'#52755c',2);if(side)art.O(263,y+75,3,'#f2d092');
    art.L(201,y+111,292,y+111,'#d6ad82',1);art.O(197,y+24,2,'#fff4ce');art.O(213,y+18,1.5,'#fff4ce');art.O(300,y+26,1.5,'#fff4ce');
    if(found[0])mark(28+70,y+28);if(found[1])mark(28+150,y+62);if(found[2])mark(28+247,y+101);
   }
   function drawGreenhouse(y,side,found){
    art.R(28,y,304,132,'#d5e4c9',8);art.R(29,y+101,302,30,'#8fa87c',0);
    art.L(48,y+27,311,y+27,'#668474',3);art.L(48,y+27,48,y+101,'#668474',3);art.L(311,y+27,311,y+101,'#668474',3);
    art.L(180,y+27,180,y+101,'#8ba28a',2);art.L(48,y+59,311,y+59,'#8ba28a',2);
    art.R(102,y+78,45,24,'#a87860',3);art.R(107,y+73,35,7,'#c08d70',2);
    art.L(124,y+74,124,y+48,'#4c7659',3);art.O(115,y+57,6,'#74a472');if(!side)art.O(133,y+53,7,'#74a472');art.O(116,y+44,5,'#74a472');
    art.L(207,y+82,207,y+48,'#527c5b',3);art.O(198,y+57,6,'#77a875');art.O(216,y+53,6,'#77a875');
    art.O(207,y+41,9,'#e3a368');art.O(207,y+41,3,'#765675');art.L(188,y+41,226,y+41,'#f4d99b',1);if(side)art.O(215,y+37,2,'#fff0b7');
    art.R(side?247:235,y+82,34,18,'#7899a5',3);art.R(side?252:240,y+77,24,7,'#9bb8ba',2);art.L(side?256:244,y+80,side?258:246,y+72,'#5e8090',2);
    art.L(65,y+111,100,y+111,'#b7c59c',2);art.L(270,y+113,299,y+113,'#b7c59c',2);
    if(found[0])mark(28+123,y+45);if(found[1])mark(28+205,y+60);if(found[2])mark(28+250,y+98);
   }
   function mark(x,y){art.S(x,y,12,'#f6b94e',2.5);art.O(x,y,2.2,'#fff1c7');}
   function drawScene(y,side,s,idx){
    if(idx===0)drawHarbor(y,side,s.found);else if(idx===1)drawMarket(y,side,s.found);else drawGreenhouse(y,side,s.found);
   }
   function finishRound(s){
    s.round++;s.found=[false,false,false];s.note=s.round<3?'A fresh pair of places is ready.':'';
    if(s.round>=3){s.active=false;api.finish(true,'Nine little changes, all found.');}
   }
   function choose(x,y){
    const s=api.state;if(!s.active||s.ended)return;
    const panels=[86,231];let localY=null;
    for(const top of panels)if(y>=top&&y<=top+132){localY=y-top;break;}
    if(localY===null||x<28||x>332)return;
    const spots=scenes[s.round].spots;
    let nearest=-1,best=19*19;
    for(let i=0;i<spots.length;i++){const dx=x-(28+spots[i].x),dy=localY-spots[i].y,d=dx*dx+dy*dy;if(d<best){best=d;nearest=i;}}
    if(nearest>=0&&!s.found[nearest]&&best<=18*18){
     s.found[nearest]=true;s.hits++;s.note='Good eye — that detail is different.';api.addScore(10);api.beep(660);
     if(s.found.every(Boolean))finishRound(s);
    }else{
     s.misses++;s.note='Not quite. Compare the two scenes again.';
     api.beep(170);if(s.misses>=3){s.active=false;api.finish(false,'Three mistaken taps. The scenes keep their secrets.');}
    }
   }
   return {
    init(){const s=api.state;s.round=0;s.misses=0;s.hits=0;s.found=[false,false,false];s.active=true;s.note='Find three small changes in each pair.';},
    tap(x,y){choose(x,y);},
    timeout(){const s=api.state;if(!s.ended)api.finish(false,'The little museum has closed for the night.');},
    draw(){
     const s=api.state,idx=Math.min(s.round,2);art.base('#182b34');
     art.T('POCKET SCENE SLEUTH',180,27,15,'#f4dca9');
     art.T('PAIR '+(idx+1)+' / 3   •   FOUND '+s.hits+' / 9',180,53,10,'#c6e1ce');
     art.T('MISTAKES '+s.misses+' / 3',180,72,9,s.misses===2?'#ff9b86':'#f0eee0');
     drawScene(86,0,s,idx);drawScene(231,1,s,idx);
     art.T('A',16,151,9,'#f3dca8');art.T('B',16,296,9,'#f3dca8');
     art.R(28,372,304,40,'#2b4148',8);art.T(s.note,180,396,9,'#e5ead8');
     art.T('Tap a change in either scene',180,433,9,'#a9c8bc');
    }
   };
  }
 );
})();
