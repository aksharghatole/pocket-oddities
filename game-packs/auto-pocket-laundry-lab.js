/* Pocket Laundry Lab — read care labels and configure safe wash programs for three delicate loads. */
(() => {
  'use strict';
  window.PocketOddities.register(
    ['Pocket Laundry Lab','puzzle','🧺','Read garment care labels and set a safe temperature, spin speed, and wash cycle for each load.','Inspect each care label. Set temperature and spin no higher than the printed maximum, then choose the required cycle. Exact recommended settings earn a perfect wash. Three damaged garments or an expired shift ends the run.'],
    api => {
      const {base,R,O,L,T}=api.art;
      const temps=[20,30,40,60],spins=[400,800,1200],cycles=['DELICATE','NORMAL','HEAVY'];
      const loads=[
        {name:'SILK SCARF',fabric:'PURE SILK',maxTemp:30,maxSpin:400,cycle:0,color:'#d88cb8',hint:'Cool water · gentle movement'},
        {name:'COTTON TOWEL',fabric:'HEAVY COTTON',maxTemp:60,maxSpin:1200,cycle:2,color:'#e6b56b',hint:'Warm wash · strong extraction'},
        {name:'LINEN SHIRT',fabric:'DYED LINEN',maxTemp:40,maxSpin:800,cycle:1,color:'#83c4ae',hint:'Moderate wash · normal movement'}
      ];
      function reset(s){
        Object.assign(s,{score:0,load:0,temp:0,spin:0,cycle:0,damaged:0,washed:0,elapsed:0,remaining:100,ended:false,note:'Read the label, set the dials, then START WASH.'});
      }
      function finish(s,won,message){if(s.ended)return;api.finish(won,message);}
      function action(name){
        const s=api.state;if(name==='restart'){reset(s);return;}if(s.ended)return;
        if(name==='temp-up'){s.temp=Math.min(temps.length-1,s.temp+1);s.note='Temperature set to '+temps[s.temp]+'°C.';}
        else if(name==='temp-down'){s.temp=Math.max(0,s.temp-1);s.note='Temperature set to '+temps[s.temp]+'°C.';}
        else if(name==='spin-up'){s.spin=Math.min(spins.length-1,s.spin+1);s.note='Spin set to '+spins[s.spin]+' RPM.';}
        else if(name==='spin-down'){s.spin=Math.max(0,s.spin-1);s.note='Spin set to '+spins[s.spin]+' RPM.';}
        else if(name==='cycle-next'){s.cycle=(s.cycle+1)%cycles.length;s.note='Cycle set to '+cycles[s.cycle]+'.';}
        else if(name==='wash'){
          const load=loads[s.load],temp=temps[s.temp],spin=spins[s.spin];
          if(s.cycle!==load.cycle||temp>load.maxTemp||spin>load.maxSpin){
            s.damaged++;s.note=s.cycle!==load.cycle?'Wrong cycle: '+load.fabric+' needs '+cycles[load.cycle]+'.':temp>load.maxTemp?'Too hot: '+temp+'°C exceeds the '+load.maxTemp+'°C label.':'Spin too fast: '+spin+' RPM exceeds '+load.maxSpin+' RPM.';
            api.beep(150);
            if(s.damaged>=3)finish(s,false,'Three garments were damaged. The laundry shift is over.');
            return;
          }
          const perfect=temp===load.maxTemp&&spin===load.maxSpin;
          api.addScore(perfect?20:15);s.washed++;api.beep(600);
          s.load++;
          if(s.load>=loads.length){finish(s,true, s.score===60?'Three perfect washes. Every garment came out clean!':'All garments washed safely. The laundry shift is complete.');return;}
          s.temp=0;s.spin=0;s.cycle=0;s.note=perfect?'Perfect settings. Next garment is ready.':'Safe wash. Exact settings earn the full 20 points.';
        }
      }
      return {
        init(){reset(api.state);api.controls([
          ['TEMP −','temp-down',true],['TEMP +','temp-up',true],
          ['SPIN −','spin-down',true],['SPIN +','spin-up',true],
          ['CYCLE','cycle-next',true],['START WASH','wash',true],['RESTART','restart']
        ]);},
        action,
        tap(x,y){
          if(y<338)return;
          if(y<390){if(x<90)action('temp-down');else if(x<180)action('temp-up');else if(x<270)action('spin-down');else action('spin-up');}
          else if(x<180)action('cycle-next');else action('wash');
        },
        update(dt){
          const s=api.state;if(s.ended)return;
          s.elapsed+=Math.max(0,Math.min(.25,Number(dt)||0));s.remaining=Math.max(0,100-s.elapsed);
          if(s.remaining<=0)finish(s,false,'The laundry shift ended before all garments were washed.');
        },
        timeout(){finish(api.state,false,'The laundry shift ended before all garments were washed.');},
        draw(){
          const s=api.state,load=loads[Math.min(s.load,loads.length-1)];
          base('#202d3a');R(0,0,360,450,'#202d3a');
          T('POCKET LAUNDRY LAB',180,27,19,'#f1d9aa');
          T('LOAD '+Math.min(s.load+1,3)+'/3   '+Math.ceil(s.remaining)+'s',180,51,10,'#c8e2df');
          T('WASHED '+s.washed+'   DAMAGED '+s.damaged+'/3   SCORE '+s.score,180,72,10,'#a9d7c4');
          R(24,88,312,136,'#344b59',12);
          R(38,102,284,108,'#e5e0d1',8);
          R(54,117,72,78,load.color,7);
          O(90,145,21,'#ffffff55');L(90,124,90,166,'#fff',2);L(69,145,111,145,'#fff',2);
          T(load.name,202,127,14,'#253643');
          T(load.fabric,202,149,10,'#52646b');
          T('MAX '+load.maxTemp+'°C  ·  '+load.maxSpin+' RPM',202,169,10,'#253643');
          T('CYCLE: '+cycles[load.cycle],202,189,11,'#8b5944');
          R(24,237,312,85,'#344b59',10);
          T('MACHINE SETTINGS',180,255,10,'#d6e5df');
          T('TEMP',86,281,10,'#d6e5df');T(temps[s.temp]+'°C',86,305,18,'#f1d9aa');
          T('SPIN',180,281,10,'#d6e5df');T(spins[s.spin]+' RPM',180,305,16,'#f1d9aa');
          T('CYCLE',274,281,10,'#d6e5df');T(cycles[s.cycle],274,305,11,'#f1d9aa');
          R(24,337,312,75,'#344b59',10);
          T('TEMP −   TEMP +   SPIN −   SPIN +',180,356,9,'#e5e0d1');
          T('CYCLE SELECT      START WASH',180,380,10,'#e5e0d1');
          T(load.hint,180,430,10,'#9ed7c1');
          T(s.note,180,445,8,'#f5e8d2');
        }
      };
    }
  );
})();
