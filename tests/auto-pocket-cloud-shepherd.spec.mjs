import{test,expect}from'@playwright/test';
import{readFileSync}from'node:fs';
import vm from'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-cloud-shepherd.js',import.meta.url),'utf8');
function create(){
 let metadata,factory;
 const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false},api={state,helpers:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))},art:{base(){},R(){},O(){},L(){},T(){}},controls(){},addScore:n=>state.score+=n,beep(){},finish:(won,message)=>{state.ended=true;api.result={won,message};}};
 const game=factory(api);game.init();return{metadata,state,api,game};
}
function deliver(run,y){run.state.x=300;run.state.y=y;run.state.vy=0;run.game.update(.05);}

test('registers the cloud route and initializes its first garden',()=>{
 const r=create();
 expect(r.metadata[0]).toBe('Pocket Cloud Shepherd');
 expect(r.metadata[1]).toBe('reflex');
 expect(r.state.delivered).toBe(0);
 expect(r.state.targetY).toBe(105);
});

test('gusts steer vertically and CALM damps an overshoot',()=>{
 const r=create();
 r.game.action('up');
 expect(r.state.vy).toBeLessThan(0);
 const lifted=r.state.vy;
 r.game.action('calm');
 expect(Math.abs(r.state.vy)).toBeLessThan(Math.abs(lifted));
 r.game.action('down');
 expect(r.state.vy).toBeGreaterThan(0);
});

test('five correctly guided clouds water the route',()=>{
 const r=create();
 for(const y of [105,168,231,294,355])deliver(r,y);
 expect(r.api.result.won).toBe(true);
 expect(r.state.delivered).toBe(5);
 expect(r.state.score).toBe(60);
});

test('three missed gardens end the shift',()=>{
 const r=create();
 for(let i=0;i<3;i++){
  r.state.x=338;r.state.y=r.state.targetY+90;r.game.update(.05);
 }
 expect(r.state.misses).toBe(3);
 expect(r.api.result.won).toBe(false);
});

test('Android compact players can steer a cloud with touch controls',async({page})=>{
 await page.setViewportSize({width:320,height:680});
 await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Cloud Shepherd');
 await page.getByRole('button',{name:'Play Pocket Cloud Shepherd',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Cloud Shepherd');
 await page.getByRole('button',{name:'GUST UP'}).tap();
 await page.getByRole('button',{name:'CALM'}).tap();
 await page.getByRole('button',{name:'GUST DOWN'}).tap();
});
