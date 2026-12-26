/* Pocket Baggage Screener — compare each X-ray tray with its declared manifest. */
(()=>{'use strict';
window.PocketOddities.register([
  'Pocket Baggage Screener','puzzle','🧳',
  'Inspect three X-ray trays and catch the undeclared item hidden in each bag.',
  'Read the manifest, inspect the five scanned objects, and tap the one that is not declared. Clear all three bags. Three incorrect calls end the shift.'
],api=>{
  const bags=[
    {manifest:'CLOTHES · BOOK · TOY · BOTTLE',items:[['SHIRT','👕',true],['BOOK','📘',true],['BATTERY','🔋',false],['TOY','🧸',true],['BOTTLE','🧴',true]],note:'A spare power cell is not on this manifest.'},
    {manifest:'SHOES · SOAP · SNACK · CAMERA',items:[['SHOES','👟',true],['SOAP','🧼',true],['APPLE','🍎',true],['CAMERA','📷',true],['SCISSORS','✂️',false]],note:'A sharp tool is not on this manifest.'},
    {manifest:'LAPTOP · CHARGER · NOTEBOOK · HEADPHONES',items:[['LAPTOP','💻',true],['CHARGER','🔌',true],['NOTEBOOK','📓',true],['HEADPHONES','🎧',true],['CHEMICAL','🧪',false]],note:'An undeclared sample vial is not on this manifest.'}
  ];
  const {base,R,O,T,panel}=api.art;
  function reset(){
    const s=api.state;
    s.round=0;s.errors=0;s.note='Compare the scan with the manifest.';
    s.last=null;s.score=0;s.ended=false;s.elapsed=0;
  }
  function init(){reset();api.controls([
    ['ITEM 1','item-0',true],['ITEM 2','item-1',true],['ITEM 3','item-2',true],
    ['ITEM 4','item-3',true],['ITEM 5','item-4',true],['RESTART','restart']
  ]);}
  function action(name){
    const s=api.state;
    if(name==='restart'){reset();return;}
    if(s.ended||!name.startsWith('item-'))return;
    const index=Number(name.slice(5));
    if(!Number.isInteger(index)||index<0||index>4)return;
    const bag=bags[s.round],item=bag.items[index];
    s.last=index;
    if(!item[2]){
      api.addScore(20);api.beep(650);s.round++;s.last=null;
      if(s.round===bags.length){api.finish(true,'All three trays cleared. Excellent screening!');return;}
      s.note='Correct catch. Load the next tray.';
      return;
    }
    s.errors++;api.beep(170);
    s.note='That item is declared. Check the manifest again.';
    if(s.errors>=3)api.finish(false,'Three incorrect calls. The screening shift is over.');
  }
  function timeout(){if(!api.state.ended)api.finish(false,'Time expired. The remaining bags were not cleared.');}
  function draw(){
    const s=api.state;base('#172638');
    R(12,12,336,426,'#20364b',16);
    T('BAGGAGE SCREENER',180,34,18,'#f6d58b');
    T('TRAY '+Math.min(s.round+1,3)+'/3   ERRORS '+s.errors+'/3',180,61,11,'#9de0d0');
    if(s.round>=bags.length){T('ALL CLEAR',180,220,24,'#9de0d0');return;}
    const bag=bags[s.round];
    panel(24,82,312,54,'#304a60');
    T('DECLARED MANIFEST',180,97,9,'#9db8cc');
    T(bag.manifest,180,119,10,'#fff1cb');
    T('X-RAY TRAY',180,164,12,'#8fd8d0');
    bag.items.forEach((item,i)=>{
      const x=25+(i%3)*106,y=184+Math.floor(i/3)*88;
      R(x,y,96,72,s.last===i?'#725c45':'#2b455d',9);
      O(x+48,y+27,19,'#496b7b');
      T(item[1],x+48,y+28,22,'#ffffff');
      T('ITEM '+(i+1),x+48,y+57,9,'#f3dfb0');
    });
    T(s.note,180,385,10,'#ffffff');
    T('TAP THE UNDECLARED OBJECT',180,417,10,'#9de0d0');
  }
  return{init,action,draw,timeout};
});
})();