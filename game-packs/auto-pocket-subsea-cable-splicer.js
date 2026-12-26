/* Pocket Subsea Cable Splicer — restore fiber pairs in three damaged undersea cable trays. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Subsea Cable Splicer','puzzle','🪢','Repair a damaged subsea data cable by pairing each fiber with its matching shore-side connector before the service window closes.','Each tray has four colored fiber pairs. Tap two shore-side connectors to swap their positions until every color matches the left-hand reference. Press TEST SPLICE to certify the tray. Three failed tests end the repair shift.'],
    api => {
      const {base,R,O,T,L}=api.art;
      const colors=['#ef6b63','#f0c85c','#55b7a5','#75a7e8'];
      const names=['CORAL','GOLD','MINT','BLUE'];
      const trays=[
        {name:'NORTH REACH',right:[2,0,3,1]},
        {name:'SHELF CROSSING',right:[1,3,0,2]},
        {name:'ABYSSAL LINK',right:[3,2,1,0]}
      ];
      function reset(s){
        Object.assign(s,{score:0,tray:0,right:trays[0].right.slice(),selected:-1,errors:0,elapsed:0,remaining:105,ended:false,note:'Swap two right-hand connectors until colors line up.'});
      }
      function finish(won,message){if(!api.state.ended)api.finish(won,message);}
      function swap(index){
        const s=api.state;
        if(s.ended||index<0||index>3)return;
        if(s.selected<0){s.selected=index;s.note='Connector '+(index+1)+' selected. Choose another connector to swap.';api.beep(420);return;}
        if(s.selected===index){s.selected=-1;s.note='Selection cleared.';return;}
        const a=s.selected,b=index;
        [s.right[a],s.right[b]]=[s.right[b],s.right[a]];
        s.selected=-1;s.note='Connectors '+(a+1)+' and '+(b+1)+' swapped.';api.beep(520);
      }
      function certify(){
        const s=api.state;if(s.ended)return;
        if(s.right.some((value,index)=>value!==index)){
          s.errors++;s.note='SPLICE FAILED: fiber colors do not match. Check the connector order.';api.beep(155);
          if(s.errors>=3)finish(false,'Three failed splice tests. The cable repair window has closed.');
          return;
        }
        api.addScore(20);api.beep(680+s.tray*70);
        s.tray++;
        if(s.tray>=trays.length){finish(true,'All three subsea cable trays are aligned. Network restored!');return;}
        s.right=trays[s.tray].right.slice();s.selected=-1;
        s.note='Tray certified. Move to the next damaged section.';
      }
      function act(name){
        if(name==='restart'){reset(api.state);return;}
        const connector=name.match(/^connector-(\\d)$/);
        if(connector){swap(Number(connector[1]));return;}
        if(name==='test')certify();
        else if(name==='clear'){api.state.selected=-1;api.state.note='Selection cleared.';}
      }
      return {
        init(){reset(api.state);api.controls([['CONNECTOR 1','connector-0',true],['CONNECTOR 2','connector-1',true],['CONNECTOR 3','connector-2',true],['CONNECTOR 4','connector-3',true],['TEST SPLICE','test',true],['CLEAR SELECTION','clear'],['RESTART','restart']]);},
        action:act,
        tap(x,y){
          if(x>=200&&x<=340&&y>=175&&y<375){
            const index=Math.round((y-198)/51);
            if(index>=0&&index<4)swap(index);
          }else if(y>=390)certify();
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Number(dt)||0);
          s.remaining=Math.max(0,105-s.elapsed);
          if(s.remaining<=0)finish(false,'The subsea maintenance window expired before the network was restored.');
        },
        timeout(){finish(false,'The subsea maintenance window expired before the network was restored.');},
        draw(){
          const s=api.state,tray=trays[Math.min(s.tray,2)];
          base('#092638');R(0,0,360,450,'#092638');
          T('SUBSEA CABLE SPLICER',180,28,18,'#b8eee2');
          T('TRAY '+Math.min(s.tray+1,3)+'/3  ·  ERRORS '+s.errors+'/3',180,53,11,'#d3e7e8');
          R(18,72,324,58,'#16465a',10);T(tray.name,180,96,15,'#fff0c2');
          T('SHORE REFERENCE',90,157,10,'#b8eee2');
          T('DAMAGED CONNECTORS',265,157,10,'#b8eee2');
          for(let i=0;i<4;i++){
            const y=180+i*51;
            R(30,y,120,37,'#123c50',7);R(210,y,120,37,s.selected===i?'#527b87':'#123c50',7);
            O(48,y+18,9,colors[i]);T(names[i],96,y+22,11,'#ffffff');
            L(158,y+18,202,y+18,'#5c8995',2);
            O(228,y+18,9,colors[s.right[i]]);
            T('PORT '+(i+1),278,y+22,10,'#ffffff');
            if(s.selected===i)R(205,y-3,130,43,'#ffffff',7);
            if(s.selected===i){R(210,y,120,37,'#527b87',7);O(228,y+18,9,colors[s.right[i]]);T('PORT '+(i+1),278,y+22,10,'#ffffff');}
          }
          R(24,397,312,34,'#16465a',8);
          T('SELECT TWO CONNECTORS TO SWAP',180,418,10,'#f4dfa5');
          T('TIME '+Math.ceil(s.remaining)+'s  ·  SCORE '+s.score,180,447,10,'#d3e7e8');
          T(s.note,180,378,9,'#b8eee2');
        }
      };
    }
  );
})();
