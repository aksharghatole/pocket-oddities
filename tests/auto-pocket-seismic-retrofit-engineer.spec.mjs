import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-seismic-retrofit-engineer.js',import.meta.url),'utf8');
function setup(){
 let meta,factory;const window={PocketOddities:{register(m,f){meta=m;factory=f;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false},result={value:null},buttons=[];
 const art=Object.fromEntries(['base','R','T','L','wrap'].map(k=>[k,()=>{}]));
 const api={state,art,controls(rows){buttons.push(...rows);},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;result.value={won,message};}};
 const game=factory(api);game.init();return{meta,state,result,game,buttons};
}
function solve(g,choice){g.game.action('choice-'+choice);g.game.action('inspect');}
test('registers the seismic retrofit strategy and touch controls',()=>{
 const g=setup();expect(g.meta.slice(0,2)).toEqual(['Pocket Seismic Retrofit Engineer','strategy']);
 expect(g.buttons.map(x=>x[1])).toEqual(['choice-0','choice-1','choice-2','choice-3','inspect','restart']);
 expect(g.state.remaining).toBe(110);
});
test('matches each structural weakness to the appropriate retrofit',()=>{
 const g=setup();solve(g,0);solve(g,1);solve(g,2);
 expect(g.result.value?.won).toBe(true);expect(g.state.safe).toBe(3);expect(g.state.score).toBe(60);
});
test('requires a selection before inspection',()=>{
 const g=setup();g.game.action('inspect');
 expect(g.state.errors).toBe(0);expect(g.state.job).toBe(0);
});
test('rejects unsuitable retrofits and ends after three errors',()=>{
 const g=setup();solve(g,2);solve(g,0);solve(g,0);solve(g,3);
 expect(g.result.value?.won).toBe(false);expect(g.state.errors).toBe(3);
});
test('restart resets progress, errors and timer',()=>{
 const g=setup();solve(g,0);solve(g,0);g.game.action('restart');
 expect(g.state.job).toBe(0);expect(g.state.safe).toBe(0);expect(g.state.errors).toBe(0);
 expect(g.state.score).toBe(0);expect(g.state.remaining).toBe(110);
});
test('timeout ends an unfinished inspection',()=>{
 const g=setup();g.game.update(111);expect(g.result.value?.won).toBe(false);
});
test('compact Android touchscreen completes all three inspections',async({page})=>{
 await page.setViewportSize({width:320,height:720});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Seismic Retrofit Engineer');
 await page.getByRole('button',{name:'Play Pocket Seismic Retrofit Engineer',exact:true}).tap();
 await expect(page.locator('#game-title')).toHaveText('Pocket Seismic Retrofit Engineer');
 for(const choice of ['X-BRACING','SHEAR WALL','BASE ISOLATORS']){
  await page.getByRole('button',{name:choice,exact:true}).tap();
  await page.getByRole('button',{name:'INSPECT RETROFIT',exact:true}).tap();
 }
 await expect(page.locator('#game-title')).toHaveText('Pocket Seismic Retrofit Engineer');
});
