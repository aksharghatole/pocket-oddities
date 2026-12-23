/* Pocket Circuit Solderer — keep the iron in each joint's safe thermal window. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Circuit Solderer','strategy','🔧','Solder twelve delicate circuit joints by balancing iron temperature against each pad’s thermal window.','Read the target temperature for each glowing pad. Use HEAT and COOL to bring the iron into the green band, then SOLDER. Temperature drifts down while you work. Three cold or overheated joints ruin the board. Complete all three circuit boards before the shift ends.'],
    api => {
      const {base,R,O,L,T}=api.art,s=api.state;
      const boards=[
        {name:'RADIO RECEIVER',pads:[340,360,330,350]},
        {name:'HARBOR LANTERN',pads:[370,350,340,360]},
        {name:'ROVER CONTROLLER',pads:[360,380,350,370]}
      ];
      const target=()=>boards[s.board].pads[s.pad];
      function act(name){
        if(s.ended)return;
        if(name==='heat'){s.temp=Math.min(410,s.temp+10);s.note='Iron warming: '+s.temp+'°C';api.beep(390);}
        else if(name==='cool'){s.temp=Math.max(250,s.temp-10);s.note='Iron cooling: '+s.temp+'°C';api.beep(250);}
        else if(name==='solder'){
          if(Math.abs(s.temp-target())<=8){
            s.joints++;api.addScore(25);api.beep(650);
            if(s.pad===3){
              if(s.board===boards.length-1){api.finish(true,'All twelve joints are bright and clean. The circuit is alive!');return;}
              s.board++;s.pad=0;s.note=boards[s.board].name+' is on the bench.';
            }else{s.pad++;s.note='Clean joint. Next pad needs '+target()+'°C.';}
          }else{
            s.defects++;s.note=s.temp<target()-8?'Cold joint — reheat the pad.':'Overheated pad — the copper lifted.';
            api.beep(140);
            if(s.defects>=3)api.finish(false,'Three damaged pads. This circuit board cannot be saved.');
          }
        }
      }
      return {
        init(){
          Object.assign(s,{t:100,board:0,pad:0,temp:300,joints:0,defects:0,ended:false,note:'Warm the iron to the target band, then solder.'});
          api.controls([['🔥 HEAT +10','heat',true],['SOLDER JOINT','solder',true],['❄ COOL −10','cool',true]]);
        },
        action:act,
        tap(x,y){
          if(s.ended||y<350)return;
          if(x<120)act('heat');else if(x>240)act('cool');else act('solder');
        },
        update(dt){
          if(s.ended)return;
          s.temp=Math.max(250,s.temp-Math.max(0,dt)*1.1);
        },
        timeout(){if(!s.ended)api.finish(false,'The soldering shift ended before the final circuit was complete.');},
        draw(){
          const goal=target(),low=goal-8,high=goal+8,ratio=Math.max(0,Math.min(1,(s.temp-250)/160));
          base('#17242d');R(0,0,360,450,'#17242d');
          T('POCKET CIRCUIT SOLDERER',180,29,18,'#f0d28e');
          T(boards[s.board].name+' · BOARD '+(s.board+1)+'/3',180,56,11,'#b9d5d0');
          T('JOINT '+(s.pad+1)+'/4   CLEAN '+s.joints+'   DEFECTS '+s.defects+'/3',180,78,10,'#f1e7ce');
          R(25,98,310,190,'#263c48',15);
          T('THERMAL WORKSTATION',180,122,10,'#b9d5d0');
          for(let i=0;i<4;i++){
            const x=76+i*69,y=190;
            if(i<s.pad)O(x,y,15,'#7ed7ae');
            else if(i===s.pad)O(x,y,18,'#f0d18a');
            else O(x,y,13,'#526a70');
            T(i<s.pad?'✓':'●',x,y+4,13,'#1b2a31');
            if(i<3)L(x+16,y,x+53,y,'#b1b7a1',4);
          }
          T('TARGET '+goal+'°C',180,230,13,'#f0d28e');
          T('SAFE BAND '+low+'–'+high+'°C',180,252,10,'#8de0bd');
          R(36,312,288,22,'#344b55',10);
          const bandX=36+288*(low-250)/160,bandW=288*(high-low)/160;
          R(bandX,312,bandW,22,'#438d73',8);
          R(36+288*ratio-4,305,8,36,'#f4e0a8',4);
          T('IRON '+Math.round(s.temp)+'°C',180,366,15,s.temp>=low&&s.temp<=high?'#8de0bd':'#f2a17f');
          R(28,390,304,38,'#263c48',10);
          T(s.note,180,414,10,'#f3ead8');
          T('HEAT  ·  SOLDER  ·  COOL',180,448,9,'#aebfc0');
        }
      };
    }
  );
})();