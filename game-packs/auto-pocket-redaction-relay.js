/* Pocket Redaction Relay — swipe a censor bar across sensitive details. */
(() => {
  'use strict';
  const FILES = [
    { title: 'FIELD NOTES', rows: [['MOSS','MIRA','NORTH','7:10'],['OWL','PINE','CABIN','BLUE']], targets: [1,6] },
    { title: 'DELIVERY SLIP', rows: [['BOX 4','RAVI','BIRCH','NOON'],['WEST','A-17','LENA','GLASS']], targets: [1,6,5] },
    { title: 'NIGHT LOG', rows: [['QUIET','JUNE','DOCK 2','LANTERN'],['EAST','K-9','MILO','FROST']], targets: [1,5,6] }
  ];
  const indexAt = (x,y) => {
    const col=Math.floor((x-28)/76), row=Math.floor((y-132)/92);
    return col<0||col>3||row<0||row>1?-1:row*4+col;
  };
  window.PocketOddities.register([
    'Pocket Redaction Relay','puzzle','🗞️',
    'Sweep a censor bar over private details in three odd little files.',
    'Drag across every gold-marked private detail to redact it. Leave ordinary words visible. Clear all three files with fewer than four mistakes.'
  ], api => {
    const {base,R,O,T,L,panel}=api.art, s=()=>api.state;
    function finish(m,won){if(m.ended)return;m.ended=true;m.won=won;api.finish(won,won?'Three files safely redacted. The archive trusts your careful hand.':'Too many harmless details were blacked out. Reset the desk and try again.');}
    function redact(m,id){
      if(m.ended||id<0||id>7||m.redacted.includes(id))return;
      if(m.file.targets.includes(id)){m.redacted.push(id);m.note='PRIVATE DETAIL SEALED';api.addScore(5);api.beep(620);if(m.redacted.length===m.file.targets.length){m.page++;if(m.page===FILES.length)finish(m,true);else{m.file=FILES[m.page];m.redacted=[];m.note='NEXT FILE · SWEEP THE GOLD DETAILS';}}}
      else {m.errors++;m.note='THAT DETAIL WAS PUBLIC';api.beep(160);if(m.errors>=4)finish(m,false);}
    }
    return {
      init(){Object.assign(s(),{t:60,page:0,file:FILES[0],redacted:[],errors:0,ended:false,won:false,drag:null,note:'DRAG THE CENSOR STRIP OVER GOLD DETAILS'});api.controls([['UNDO LAST REDACTION','undo',true]]);},
      down(x,y){const id=indexAt(x,y);if(id>=0&&!s().redacted.includes(id))s().drag={id,x,y};},
      move(x,y){const m=s();if(m.drag){m.drag.x=x;m.drag.y=y;}},
      up(){const m=s();if(m.drag){const id=indexAt(m.drag.x,m.drag.y);m.drag=null;redact(m,id);}},
      tap(x,y){redact(s(),indexAt(x,y));},
      action(name){const m=s();if(name==='undo'&&!m.ended&&m.redacted.length){m.redacted.pop();m.note='LAST REDACTION REMOVED';}},
      timeout(){finish(s(),false);},
      draw(){const m=s();base('#1c202b');R(0,0,360,450,'#1c202b');T('REDACTION RELAY',180,32,18,'#f1dba7');T('FILE '+(m.page+1)+' / 3',84,64,11,'#a9c7c5');T('ERRORS '+m.errors+' / 4',275,64,11,m.errors>=2?'#f39b8d':'#d4c9a9');panel(22,84,316,286,'#323943');T(m.file.title,180,110,12,'#bed9cb');
        m.file.rows.flat().forEach((word,id)=>{const col=id%4,row=Math.floor(id/4),x=66+col*76,y=174+row*92,redacted=m.redacted.includes(id),privateBit=m.file.targets.includes(id);panel(x-34,y-28,68,56,redacted?'#121720':'#48515a');if(redacted){R(x-27,y-8,54,17,'#13161d',3);T('SEALED',x,y+23,8,'#a2b5ab');}else{T(word,x,y+4,12,privateBit?'#f0cd7c':'#e0e5d9');if(privateBit)O(x+27,y-20,4,'#edc772');}});
        T(m.drag?'CENSOR STRIP READY · RELEASE ON A DETAIL':'DRAG A DETAIL OR TAP IT TO APPLY THE STRIP',180,397,9,'#c8d3c5');T(m.note,180,428,9,m.errors>=3?'#f39b8d':'#9ecbb6');L(34,442,326,442,'#48575b',1);
      }
    };
  });
})();
