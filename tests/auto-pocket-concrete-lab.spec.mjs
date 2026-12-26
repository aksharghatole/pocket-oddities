import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-concrete-lab.js',import.meta.url),'utf8');
const mixes=[[3,3,4,2],[2,4,4,2],[3,4,3,2]];
function setup(){
 let meta,factory;const window={PocketOddities:{register(m,f){meta=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false},result={value:null},buttons=[];
 const api={state,art:Object.fromEntries(['base','R','T'].map(k=>[k,()=>{}])),controls(rows){buttons.push(...rows);},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;result.value={won,message};}};
 const game=factory(api);game.init();return{meta,state,result,game,buttons};
}
function build(g,mix){
 const keys=['cement','sand','gravel','water'];
 keys.forEach((key,i)=>{for(let n=0;n<mix[i];n++)g.game.action('add-'+key);});
 g.game.action('pour');
}
test('registers a strategy game with accessible ingredient controls',()=>{
 const g=setup();expect(g.meta.slice(0,2)).toEqual(['Pocket Concrete Lab','strategy']);
 expect(g.buttons.map(x=>x[1])).toEqual(['add-cement','remove-cement','add-sand','remove-sand','add-gravel','remove-gravel','add-water','remove-water','clear','pour','restart']);
 expect(g.state.remaining).toBe(110);
});
test('pours all three specified mixes for a 60 point win',()=>{
 const g=setup();for(const mix of mixes)build(g,mix);
 expect(g.result.value?.won).toBe(true);expect(g.state.batch).toBe(3);expect(g.state.score).toBe(60);
});
test('rejects an incorrect mix and permits correction',()=>{
 const g=setup();build(g,[4,2,4,2]);expect(g.state.rejects).toBe(1);expect(g.state.batch).toBe(0);
 g.game.action('clear');build(g,mixes[0]);expect(g.state.batch).toBe(1);
});
test('prevents overfilling and requires exactly twelve scoops',()=>{
 const g=setup();for(let i=0;i<14;i++)g.game.action('add-cement');
 expect(g.state.total).toBe(8);g.game.action('pour');expect(g.state.batch).toBe(0);expect(g.state.rejects).toBe(0);
});
test('remove and clear restore available batch capacity',()=>{
 const g=setup();for(let i=0;i<8;i++)g.game.action('add-sand');
 g.game.action('remove-sand');expect(g.state.total).toBe(7);
 g.game.action('clear');expect(g.state.mix).toEqual([0,0,0,0]);expect(g.state.total).toBe(0);
});
test('three rejected pours end the shift',()=>{
 const g=setup();for(let i=0;i<3;i++){build(g,[3,3,3,3]);g.game.action('clear');}
 expect(g.result.value?.won).toBe(false);expect(g.state.rejects).toBe(3);
});
test('restart resets score, batch, rejects and timer',()=>{
 const g=setup();build(g,mixes[0]);g.game.action('restart');
 expect(g.state.batch).toBe(0);expect(g.state.score).toBe(0);expect(g.state.rejects).toBe(0);
 expect(g.state.mix).toEqual([0,0,0,0]);expect(g.state.remaining).toBe(110);
});
test('timeout ends an unfinished pour schedule',()=>{
 const g=setup();g.game.update(111);expect(g.result.value?.won).toBe(false);
});
test('compact Android touchscreen completes all three pours',async({page})=>{
 await page.setViewportSize({width:360,height:740});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Concrete Lab');
 await page.getByRole('button',{name:'Play Pocket Concrete Lab',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Concrete Lab');
 const names=['CEMENT','SAND','GRAVEL','WATER'];
 for(const mix of mixes){
  for(let i=0;i<mix.length;i++)for(let n=0;n<mix[i];n++)await page.getByRole('button',{name:names[i]+' +',exact:true}).tap();
  await page.getByRole('button',{name:'POUR BATCH',exact:true}).tap();
 }
 await expect(page.locator('#game-title')).toHaveText('Pocket Concrete Lab');
});
