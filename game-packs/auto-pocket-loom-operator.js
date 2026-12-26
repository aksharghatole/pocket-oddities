/* Pocket Loom Operator — weave precise color sequences on a tiny hand loom. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Loom Operator','puzzle','🧶','Weave three miniature tapestries by threading the shuttle through exact color sequences.','Read the four-color row pattern, select yarn colors in order, then press WEAVE ROW. Complete four rows on each tapestry. A wrong color unravels the current row and costs a strike. Three strikes or an expired shift ends the workshop.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const colors=[
        {name:'AMBER',hex:'#f2b45f'},
        {name:'TEAL',hex:'#65c9c0'},
        {name:'VIOLET',hex:'#b99be8'},
        {name:'CORAL',hex:'#ef8e86'}
      ];
      const patterns=[
        [['AMBER','TEAL','AMBER','VIOLET'],['TEAL','TEAL','CORAL','AMBER'],['VIOLET','AMBER','CORAL','TEAL'],['CORAL','VIOLET','TEAL','AMBER']],
        [['TEAL','CORAL','VIOLET','TEAL'],['AMBER','VIOLET','AMBER','CORAL'],['CORAL','TEAL','AMBER','VIOLET'],['VIOLET','CORAL','TEAL','CORAL']],
        [['VIOLET','AMBER','TEAL','CORAL'],['CORAL','CORAL','AMBER','TEAL'],['TEAL','VIOLET','CORAL','AMBER'],['AMBER','TEAL','VIOLET','VIOLET']]
      ];
      const names=['SUNRISE RUNNER','DEEP WATER','NIGHT GARDEN'];
      const controls=[
        ...colors.map(c=>[c.name,'yarn-'+c.name,true]),
        ['WEAVE ROW','weave',true],['RESTART','restart']
      ];
      function reset(s){
        Object.assign(s,{score:0,level:1,row:0,strikes:0,remaining:120,ended:false,thread:[],note:'Choose the first yarn in the pattern.'});
      }
      function fail(s,msg){
        s.strikes++;s.thread=[];s.note=msg+' Strikes '+s.strikes+'/3.';
        api.beep(150);
        if(s.strikes>=3)api.finish(false,'Three rows unravelled. The loom has closed for the day.');
      }
      function action(name){
        const s=api.state;
        if(name==='restart'){reset(s);return;}
        if(s.ended)return;
        if(name.startsWith('yarn-')){
          if(s.thread.length>=4)return;
          const chosen=name.slice(5),target=patterns[s.level-1][s.row][s.thread.length];
          if(chosen!==target){fail(s,'Wrong yarn. The row has been cleared.');return;}
          s.thread.push(chosen);s.note='Thread '+s.thread.length+'/4 secured.';
          api.beep(330+s.thread.length*55);
          return;
        }
        if(name==='weave'){
          if(s.thread.length!==4){s.note='Thread all four colors before weaving.';return;}
          const target=patterns[s.level-1][s.row];
          if(!target.every((v,i)=>v===s.thread[i])){fail(s,'The weave does not match the draft.');return;}
          api.addScore(5);s.thread=[];s.row++;api.beep(680);
          if(s.row===4){
            if(s.level===3){api.finish(true,'Three beautiful tapestries. Master weaver achieved!');return;}
            s.level++;s.row=0;s.note=names[s.level-1]+' — new draft loaded.';
          }else s.note='Row woven! '+(4-s.row)+' rows remain on this tapestry.';
        }
      }
      return {
        init(){reset(api.state);api.controls(controls);},
        action,
        tap(x,y){
          if(y>=330&&y<=395){
            const index=Math.floor((x-20)/80);
            if(index>=0&&index<4)action('yarn-'+colors[index].name);
          }
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.remaining=Math.max(0,s.remaining-Math.max(0,Number(dt)||0));
          if(s.remaining<=0)api.finish(false,'The weaving shift ended before the three tapestries were complete.');
        },
        timeout(){if(!api.state.ended)api.finish(false,'The weaving shift ended before the three tapestries were complete.');},
        draw(){
          const s=api.state,pattern=patterns[s.level-1][s.row]||patterns[2][3];
          base('#202235');R(0,0,360,450,'#202235');
          T('POCKET LOOM OPERATOR',180,28,17,'#f4d59a');
          T(names[s.level-1]+'  ·  TAPESTRY '+s.level+'/3',180,53,11,'#c8d9e8');
          T('SCORE '+s.score+'   STRIKES '+s.strikes+'/3   '+Math.ceil(s.remaining)+'s',180,77,10,'#f2f0e8');
          R(24,95,312,208,'#394052',12);
          R(38,109,284,180,'#e5d8c2',8);
          T('DRAFT · WEAVE THIS ROW',180,130,11,'#35364a');
          for(let i=0;i<4;i++){
            const x=66+i*76;
            R(x-23,151,46,52,colors.find(c=>c.name===pattern[i]).hex,5);
            T(String(i+1),x,218,10,'#35364a');
            if(s.thread[i]){R(x-20,231,40,8,colors.find(c=>c.name===s.thread[i]).hex,3);}
            else R(x-20,231,40,8,'#b7ad9c',3);
          }
          R(38,263,284,28,'#d2c5ad',5);
          T('THREAD '+s.thread.length+'/4',180,282,10,'#343449');
          R(24,313,312,91,'#34394e',10);
          T('SELECT YARN',180,329,10,'#f4d59a');
          colors.forEach((c,i)=>{
            const x=20+i*80;
            R(x+4,342,72,44,c.hex,8);
            T(c.name,x+40,369,9,'#202235');
          });
          T('Tap four colors in order, then WEAVE ROW.',180,426,10,'#d9e1e8');
          T(s.note,180,446,8,'#f1d9a6');
        }
      };
    }
  );
})();
