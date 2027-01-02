import{test,expect}from'@playwright/test';
import{readFileSync}from'node:fs';
import vm from'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-free-throw-coach.js',import.meta.url),'utf8');
function boot(){
 let metadata,factory,buttons=[],outcome=null;
 const state={score:0,ended:false};
 const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888'},
  art:Object.fromEntries(['base','R','O','S','L','T'].map(k=>[k,()=>{}])),
  controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},
  finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
 vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
 const game=factory(api);game.init();return{game,state,metadata,buttons:()=>buttons,outcome:()=>outcome};
}
function tune(g,angle,power){
 while(g.state.angle<angle)g.game.action('angle-up');
 while(g.state.angle>angle)g.game.action('angle-down');
 while(g.state.power<power)g.game.action('power-up');
 while(g.state.power>power)g.game.action('power-down');
 g.game.action('shoot');
}
test('registers the free-throw coach with six touch controls',()=>{
 const g=boot();expect(g.metadata.slice(0,2)).toEqual(['Pocket Free-Throw Coach','strategy']);
 expect(g.buttons().map(x=>x[1])).toEqual(['angle-down','angle-up','power-down','power-up','shoot','restart']);
});
test('three calibrated shots earn exactly 60 points',()=>{
 const g=boot();tune(g,42,6);expect(g.state.score).toBe(20);expect(g.state.round).toBe(1);
 tune(g,48,8);expect(g.state.score).toBe(40);expect(g.state.round).toBe(2);
 tune(g,36,9);expect(g.state.score).toBe(60);expect(g.outcome()?.won).toBe(true);
});
test('incorrect angle or power records a miss without advancing',()=>{
 const g=boot();g.game.action('shoot');expect(g.state.misses).toBe(1);
 expect(g.state.round).toBe(0);expect(g.state.score).toBe(0);
 expect(g.state.feedback).toContain('OFF');
});
test('three missed shots end practice',()=>{
 const g=boot();g.game.action('shoot');g.game.action('shoot');g.game.action('shoot');
 expect(g.state.misses).toBe(3);expect(g.outcome()?.won).toBe(false);
});
test('release settings are bounded and restart restores the first drill',()=>{
 const g=boot();for(let i=0;i<30;i++){g.game.action('angle-up');g.game.action('power-up');}
 expect(g.state.angle).toBe(60);expect(g.state.power).toBe(10);
 for(let i=0;i<40;i++){g.game.action('angle-down');g.game.action('power-down');}
 expect(g.state.angle).toBe(30);expect(g.state.power).toBe(3);
 g.game.action('restart');expect(g.state.angle).toBe(40);expect(g.state.power).toBe(5);
 expect(g.state.score).toBe(0);expect(g.state.misses).toBe(0);expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished practice and finished games ignore actions',()=>{
 const g=boot();g.game.update(101);expect(g.outcome()?.won).toBe(false);
 const h=boot();h.game.timeout();h.game.action('angle-up');expect(h.state.angle).toBe(40);
});
test('draws the court, hoop, ball and live trajectory preview',()=>{
 const calls=[];let factory;
 vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{factory=f;}}}},{timeout:1000});
 const api={state:{score:0,ended:false,round:0,misses:0,t:100,angle:40,power:5,feedback:'',note:'Set shot'},
  colors:{yellow:'#ff0',mint:'#0f0',white:'#fff',muted:'#888'},
  art:{base(){},R(){},O(...a){calls.push(['O',...a]);},S(...a){calls.push(['S',...a]);},L(...a){calls.push(['L',...a]);},T(...a){calls.push(['T',...a]);}},
  controls(){},addScore(){},beep(){},finish(){}};
 const game=factory(api);game.init();game.draw();
 expect(calls.some(x=>x[0]==='T'&&x[1]==='FREE-THROW COACH')).toBe(true);
 expect(calls.filter(x=>x[0]==='L').length).toBeGreaterThan(10);
});
test('320px Android touchscreen completes all three free throws',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Free-Throw Coach');
 await page.getByRole('button',{name:'Play Pocket Free-Throw Coach',exact:true}).tap();
 await page.getByRole('button',{name:'ANGLE +',exact:true}).tap();
 await page.getByRole('button',{name:'ANGLE +',exact:true}).tap();
 await page.getByRole('button',{name:'POWER +',exact:true}).tap();
 await page.getByRole('button',{name:'SHOOT',exact:true}).tap();
 await expect(page.locator('#score')).toHaveText('20');
 for(let i=0;i<8;i++)await page.getByRole('button',{name:'ANGLE +',exact:true}).tap();
 for(let i=0;i<3;i++)await page.getByRole('button',{name:'POWER +',exact:true}).tap();
 await page.getByRole('button',{name:'SHOOT',exact:true}).tap();
 await expect(page.locator('#score')).toHaveText('40');
 for(let i=0;i<4;i++)await page.getByRole('button',{name:'ANGLE −',exact:true}).tap();
 for(let i=0;i<4;i++)await page.getByRole('button',{name:'POWER +',exact:true}).tap();
 await page.getByRole('button',{name:'SHOOT',exact:true}).tap();
 await expect(page.locator('#score')).toHaveText('60');
 await expect(page.locator('#game-overlay')).toBeVisible();
});
