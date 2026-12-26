/* Pocket Coral Nursery — match coral growth forms to reef light and current conditions. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Coral Nursery','strategy','🪸','Restore three damaged reefs by matching coral growth forms to the light and current conditions at each site.','Choose a coral species, then tap a reef site. Branching coral likes high light and fast flow; massive coral prefers mid light and calm flow; plate coral thrives in low light and mid flow. Restore all twelve sites. Three mismatches end the nursery shift.'],
    api => {
      const {base,R,O,S,T}=api.art, U=api.colors;
      const species={
        branching:{label:'BRANCHING',color:'#78e6c4',mark:'Y',light:'HIGH LIGHT',flow:'FAST FLOW'},
        massive:{label:'MASSIVE',color:'#f6c77c',mark:'●',light:'MID LIGHT',flow:'CALM FLOW'},
        plate:{label:'PLATE',color:'#a6b6ff',mark:'◎',light:'LOW LIGHT',flow:'MID FLOW'}
      };
      const reefs=[
        {name:'SUNLIT LAGOON',note:'Bright shallows · gentle surge',sites:['branching','massive','plate','branching']},
        {name:'TURTLE SHELF',note:'Clear water · steady current',sites:['massive','plate','plate','branching']},
        {name:'BLUE GARDEN',note:'Deep blue · low light',sites:['plate','massive','branching','massive']}
      ];
      const centers=[[95,220],[265,220],[95,315],[265,315]];
      function controls(m){
        api.controls([
          ['BRANCHING','branching',m.selected==='branching'],
          ['MASSIVE','massive',m.selected==='massive'],
          ['PLATE','plate',m.selected==='plate'],
          ['RESTART','restart']
        ]);
      }
      function reset(m){
        m.reef=0;m.site=0;m.lives=3;m.selected='branching';m.t=105;m.elapsed=0;
        m.ended=false;m.score=0;m.restored=0;m.note='Match each site\'s light and flow conditions.';
        m.placed=Array.from({length:3},()=>Array(4).fill(null));
        controls(m);
      }
      return {
        init(){reset(api.state);},
        action(name){
          const m=api.state;
          if(name==='restart'){reset(m);return;}
          if(m.ended||!species[name])return;
          m.selected=name;m.note=species[name].label+' selected — find a matching habitat.';
          controls(m);
        },
        tap(x,y){
          const m=api.state;
          if(m.ended)return;
          const index=centers.findIndex(([cx,cy])=>Math.abs(x-cx)<=62&&Math.abs(y-cy)<=43);
          if(index<0||m.placed[m.reef][index])return;
          const expected=reefs[m.reef].sites[index];
          if(m.selected!==expected){
            m.lives--;m.note='Habitat mismatch. Read the light and flow labels.';
            api.beep(170);
            if(m.lives<=0)api.finish(false,'Three coral fragments were placed in the wrong habitat. The nursery shift is over.');
            return;
          }
          m.placed[m.reef][index]=m.selected;m.restored++;m.note='Healthy fragment secured!';
          api.addScore(5);api.beep(520);
          if(m.site<3)m.site++;
          else if(m.reef<2){m.reef++;m.site=0;m.note=reefs[m.reef].name+' — new habitat conditions.';}
          else api.finish(true,'All twelve coral fragments are thriving. Reef restoration complete!');
        },
        timeout(){api.finish(false,'The restoration window closed before every reef recovered.');},
        update(dt){const m=api.state;if(!m.ended)m.elapsed=(m.elapsed||0)+dt;},
        draw(){
          const m=api.state,reef=reefs[m.reef];
          base('#102b3b');
          T('CORAL NURSERY',180,31,22,U.mint);
          T('REEF '+(m.reef+1)+'/3  ·  SITE '+Math.min(4,m.site+1)+'/4',180,59,12,U.yellow);
          T(reef.name,180,88,15,U.white);
          T(reef.note,180,108,10,U.muted);
          R(22,129,316,232,'#17485a',17);
          R(30,137,300,216,'#1d6470',13);
          centers.forEach(([x,y],i)=>{
            const placed=m.placed[m.reef][i], required=species[reef.sites[i]];
            R(x-61,y-38,122,76,placed?'#245b58':'#24546a',12);
            if(placed){
              const spec=species[placed];O(x,y-10,16,spec.color);T(spec.mark,x,y-7,20,'#153345');
              T('RESTORED',x,y+23,9,U.mint);
            }else{
              S(x,y-17,12,'#78c6c8',2);O(x,y-17,3,'#78c6c8');
              T(required.light,x,y+7,9,U.white);
              T(required.flow,x,y+23,9,U.yellow);
            }
            T('SITE '+(i+1),x,y-31,8,U.muted);
          });
          R(25,372,310,45,'#203d50',12);
          T('SELECTED: '+species[m.selected].label,180,394,12,species[m.selected].color);
          T('♥ '.repeat(m.lives)+'♡ '.repeat(3-m.lives)+'   '+m.restored+'/12 RESTORED',180,432,11,U.white);
          T(m.note,180,447,9,U.muted);
        }
      };
    }
  );
})();
