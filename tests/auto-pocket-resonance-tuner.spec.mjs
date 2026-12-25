import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../game-packs/auto-pocket-resonance-tuner.js',import.meta.url),'utf8');
function start(deferred=false){let factory,metadata,result,current=deferred?null:{score:0,ended:false};const api={get state(){return current;},set state(v){current=v;},art:Object.fromEntries(['base','R','O','T'].map(k=>[k,()=>{}])),addScore(n=1){current.score+=n;},finish(won,message){if(current.ended)return;current.ended=true;result={won,message};},beep(){},controls(items){api.controlsList=items;}};vm.runInNewContext(src,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});const game=factory(api);game.init();return{game,get state(){return current;},api,metadata,result:()=>result};}
function setPosition(g,n){while(g.state.position<n)g.game.action('right');while(g.state.position>n)g.game.action('left');}
test('Resonance Tuner registers and initializes when engine state is lazy',()=>{const g=start(true);expect(g.metadata[0]).toBe('Pocket Resonance Tuner');expect(g.state.stage).toBe(0);expect(g.api.controlsList).toHaveLength(3);});
test('quiet counterweight positions stabilize all three structures',()=>{const g=start();for(const p of [2,4,1]){setPosition(g,p);g.game.action('test');}expect(g.result().won).toBe(true);expect(g.state.passed).toBe(3);expect(g.state.score).toBe(90);});
test('three tests outside the safe vibration band end the shift',()=>{const g=start();for(let i=0;i<3;i++)g.game.action('test');expect(g.result().won).toBe(false);expect(g.state.misses).toBe(3);});
test('counterweight cannot move beyond its five positions',()=>{const g=start();for(let i=0;i<8;i++)g.game.action('left');expect(g.state.position).toBe(0);for(let i=0;i<8;i++)g.game.action('right');expect(g.state.position).toBe(4);});
test('timeout ends an unfinished tuning shift',()=>{const g=start();g.game.timeout();expect(g.result().won).toBe(false);expect(g.state.ended).toBe(true);});
test('compact Android touchscreen buttons complete all three structures',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Resonance Tuner');
 await page.getByRole('button',{name:'Play Pocket Resonance Tuner',exact:true}).click();
 for(const [target,score] of [[2,'30'],[4,'60'],[1,'90']]){
   for(let i=0;i<target;i++)await page.getByRole('button',{name:'MOVE WEIGHT ▶'}).click();
   await page.getByRole('button',{name:'TEST DAMPER'}).click();
   await expect(page.locator('#score')).toHaveText(score);
 }
 await expect(page.locator('#overlay-title')).toHaveText('You did it!');
});
