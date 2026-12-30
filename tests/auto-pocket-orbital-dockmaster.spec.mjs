import{test,expect}from'@playwright/test';
import{readFileSync}from'node:fs';
import vm from'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-orbital-dockmaster.js',import.meta.url),'utf8');
function boot(){
 let factory,metadata,buttons=[],outcome=null;
 const state={score:0,ended:false,elapsed:0};
 const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888',pink:'#f0f'},
  art:Object.fromEntries(['base','R','O','S','L','T'].map(k=>[k,()=>{}])),
  controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},
  finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
 vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
 const game=factory(api);game.init();return{game,state,metadata,buttons:()=>buttons,outcome:()=>outcome};
}
function dock(g,p,r){
 for(let i=0;i<Math.abs(p);i++)g.game.action(p>0?'prograde-up':'prograde-down');
 for(let i=0;i<Math.abs(r);i++)g.game.action(r>0?'radial-up':'radial-down');
 g.game.action('execute');
}
test('registers the orbital dockmaster and six touch controls',()=>{
 const g=boot();expect(g.metadata[0]).toBe('Pocket Orbital Dockmaster');
 expect(g.buttons().map(x=>x[0])).toEqual(['PROGRADE −','PROGRADE +','RADIAL −','RADIAL +','EXECUTE BURN','RESTART']);
 expect(g.state.t).toBe(105);
});
test('three precise burns complete all rendezvous for exactly 60 points',()=>{
 const g=boot();dock(g,2,-1);expect(g.state.score).toBe(20);expect(g.state.round).toBe(1);
 dock(g,-1,2);expect(g.state.score).toBe(40);expect(g.state.round).toBe(2);
 dock(g,1,1);expect(g.state.score).toBe(60);expect(g.outcome()?.won).toBe(true);
});
test('a mismatched burn records a miss without advancing',()=>{
 const g=boot();g.game.action('execute');expect(g.state.errors).toBe(1);
 expect(g.state.round).toBe(0);expect(g.state.score).toBe(0);
 expect(g.state.feedback).toContain('ERROR');
});
test('three missed burns end the mission',()=>{
 const g=boot();g.game.action('execute');g.game.action('execute');g.game.action('execute');
 expect(g.state.errors).toBe(3);expect(g.outcome()?.won).toBe(false);
});
test('burn controls stay within safe bounds and restart resets the flight plan',()=>{
 const g=boot();for(let i=0;i<8;i++){g.game.action('prograde-up');g.game.action('radial-up');}
 expect(g.state.prograde).toBe(2);expect(g.state.radial).toBe(2);
 for(let i=0;i<8;i++){g.game.action('prograde-down');g.game.action('radial-down');}
 expect(g.state.prograde).toBe(-2);expect(g.state.radial).toBe(-2);
 g.game.action('restart');expect(g.state.prograde).toBe(0);expect(g.state.radial).toBe(0);
 expect(g.state.score).toBe(0);expect(g.state.errors).toBe(0);expect(g.state.ended).toBe(false);
});
test('timer and timeout hook end an unfinished docking shift',()=>{
 const g=boot();g.game.update(106);expect(g.outcome()?.won).toBe(false);
 const h=boot();h.game.timeout();expect(h.outcome()?.won).toBe(false);
});
test('draws orbital tracks, craft and target indicators',()=>{
 const calls=[];let factory;
 vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{factory=f;}}}},{timeout:1000});
 const api={state:{score:0,ended:false,round:0,errors:0,t:105,prograde:0,radial:0,feedback:'',note:'Set burn'},
  colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888',pink:'#f0f'},
  art:{base(){},R(){},O(...a){calls.push(['O',...a]);},S(...a){calls.push(['S',...a]);},L(){},T(...a){calls.push(['T',...a]);}},
  controls(){},addScore(){},beep(){},finish(){}};
 const game=factory(api);game.init();game.draw();
 expect(calls.some(x=>x[0]==='T'&&x[1]==='ORBITAL DOCKMASTER')).toBe(true);
 expect(calls.filter(x=>x[0]==='O').length).toBeGreaterThan(2);
});
test('320px Android touchscreen completes all three docking missions',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Orbital Dockmaster');
 await page.getByRole('button',{name:'Play Pocket Orbital Dockmaster',exact:true}).tap();
 await page.getByRole('button',{name:'PROGRADE +',exact:true}).tap();
 await page.getByRole('button',{name:'PROGRADE +',exact:true}).tap();
 await page.getByRole('button',{name:'RADIAL −',exact:true}).tap();
 await page.getByRole('button',{name:'EXECUTE BURN',exact:true}).tap();
 await expect(page.locator('#score')).toHaveText('20');
 await page.getByRole('button',{name:'PROGRADE −',exact:true}).tap();
 await page.getByRole('button',{name:'PROGRADE −',exact:true}).tap();
 await page.getByRole('button',{name:'RADIAL +',exact:true}).tap();
 await page.getByRole('button',{name:'RADIAL +',exact:true}).tap();
 await page.getByRole('button',{name:'EXECUTE BURN',exact:true}).tap();
 await expect(page.locator('#score')).toHaveText('40');
 await page.getByRole('button',{name:'PROGRADE +',exact:true}).tap();
 await page.getByRole('button',{name:'RADIAL −',exact:true}).tap();
 await page.getByRole('button',{name:'EXECUTE BURN',exact:true}).tap();
 await expect(page.locator('#score')).toHaveText('60');
});
