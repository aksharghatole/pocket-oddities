/* Pocket Kettlewhistle — pour each cup inside the little kettle's sweet spot. */
(() => {
  'use strict';
  window.PocketOddities.register([
    'Pocket Kettlewhistle','strategy','🫖',
    'The teahouse kettle runs hot. Warm three cups without serving them cold or scalding.',
    'Tap HEAT to raise the temperature by 10°. Pour between 70° and 85°. Three cups win; three bad pours end the shift.'
  ], api => {
    const {base,R,O,T,L}=api.art;
    const low=70,high=85,goal=3;
    function pour(){
      const s=api.state;if(s.ended)return;
      if(s.temp>=low&&s.temp<=high){
        s.cups++;api.addScore(25);api.beep(520+s.cups*90);
        s.message='A lovely cup. '+s.cups+'/'+goal+' served.';
        s.temp=30;
        if(s.cups>=goal)api.finish(true,'Three perfect cups. The teahouse is saved!');
      }else{
        s.spills++;api.beep(150);
        s.message=(s.temp<low?'Too cool to steep.':'Scalding! The leaves went bitter.')+' '+s.spills+'/3 spoiled pours.';
        if(s.spills>=3){api.finish(false,'The teahouse ran out of patient customers.');return;}
      }
    }
    return {
      init(){
        const s=api.state;s.t=55;s.temp=30;s.cups=0;s.spills=0;
        s.message='Warm the kettle, then pour in the green band.';
        api.controls([['HEAT','heat',true],['POUR','pour',true]]);
      },
      action(name){
        const s=api.state;if(s.ended)return;
        if(name==='heat'){
          s.temp=Math.min(100,s.temp+10);
          s.message='Kettle: '+s.temp+'°. Pour at 70°–85°.';
          api.beep(240+s.temp*2);
        }
        if(name==='pour')pour();
      },
      timeout(){if(!api.state.ended)api.finish(false,'Closing time. The last cup never made it to the table.');},
      draw(){
        const s=api.state;
        base('#20283a');
        T('POCKET KETTLEWHISTLE',180,34,18,'#f5e5c6');
        T('CUPS '+s.cups+'/'+goal+'    SPOILS '+s.spills+'/3',180,65,12,'#d0ead5');
        R(34,100,292,286,'#344256',20);
        // A hand-drawn kettle and a clear temperature lane.
        R(91,142,158,112,'#c78b62',30);O(170,142,24,'#c78b62');
        O(170,256,12,'#293446');R(108,179,124,11,'#e4b17e',5);
        L(250,168,283,154,'#dbbd9a',8);L(283,154,292,166,'#dbbd9a',8);
        T('TEA KETTLE',170,279,12,'#fff1d4');
        R(66,311,228,24,'#263144',12);
        R(70,315,low/100*220,16,'#74bca1',8);
        R(70+low/100*220,315,(high-low)/100*220,16,'#e7c967',8);
        R(70+high/100*220,315,(100-high)/100*220,16,'#d96d66',8);
        R(70,310,Math.max(4,s.temp/100*220),26,'#fff4d9',4);
        T('30°',69,352,10,'#b9cedb');T('70°–85° POUR',181,352,11,'#ffe7a7');T('100°',291,352,10,'#b9cedb');
        T(s.temp+'°',180,392,18,'#fff4d9');
        T(s.message,180,433,10,'#edf2f6');
      }
    };
  });
})();
