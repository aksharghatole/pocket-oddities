import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-pith-ball-lab.js',import.meta.url),'utf8');
function setup(){
 let metadata,factory;
 vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
 const state={score:0,ended:false};
 const api={state,art:Object.fromEntries(['base','R','O','L','T','panel'].map(k=>[k,()=>{}])),controls(rows){api.buttons=rows;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){if(state.ended)return;state.ended=true;api.result={won,message};}};
 const game=factory(api);game.init();return{metadata,state,api,game};
}
test('registers three touch-first pith-ball experiments and six controls',()=>{
 const g=setup();expect(g.metadata.slice(0,2)).toEqual(['Pocket Pith Ball Lab','puzzle']);
 expect(g.api.buttons.map(x=>x[1])).toEqual(['rub-positive','rub-negative','touch','ground','test','restart']);
 expect(g.state.t).toBe(110);
});
test('transfers positive and negative charge, then grounds the final ball for 60 points',()=>{
 const g=setup();
 g.game.action('rub-positive');g.game.action('touch');g.game.action('test');
 expect(g.state.round).toBe(1);expect(g.state.score).toBe(20);
 g.game.action('rub-negative');g.game.action('touch');g.game.action('test');
 expect(g.state.round).toBe(2);expect(g.state.score).toBe(40);
 g.game.action('ground');g.game.action('test');
 expect(g.api.result.won).toBe(true);expect(g.state.score).toBe(60);
});
test('does not transfer charge from a neutral rod',()=>{
 const g=setup();g.game.action('touch');expect(g.state.ball).toBe(0);
 expect(g.state.errors).toBe(0);
});
test('rejects a wrong polarity without advancing the experiment',()=>{
 const g=setup();g.game.action('rub-negative');g.game.action('touch');g.game.action('test');
 expect(g.state.round).toBe(0);expect(g.state.errors).toBe(1);
});
test('three failed tests end the lab',()=>{
 const g=setup();for(let i=0;i<3;i++)g.game.action('test');
 expect(g.api.result.won).toBe(false);expect(g.state.ended).toBe(true);
});
test('restart clears score, errors, timer and restores the first experiment',()=>{
 const g=setup();g.game.action('rub-positive');g.game.action('touch');g.game.action('test');g.game.update(20);g.game.action('restart');
 expect(g.state.round).toBe(0);expect(g.state.score).toBe(0);expect(g.state.errors).toBe(0);expect(g.state.t).toBe(110);
});
test('timeout ends an unfinished experiment',()=>{
 const g=setup();g.game.update(110);expect(g.api.result.won).toBe(false);expect(g.state.ended).toBe(true);
});
test('320px Android players can complete all three experiments using touch buttons',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Pith Ball Lab');
 await page.getByRole('button',{name:'Play Pocket Pith Ball Lab',exact:true}).tap();
 await page.getByRole('button',{name:/rub wool/i}).tap();
 await page.getByRole('button',{name:/touch ball/i}).tap();
 await page.getByRole('button',{name:/test charge/i}).tap();
 await page.getByRole('button',{name:/rub silk/i}).tap();
 await page.getByRole('button',{name:/touch ball/i}).tap();
 await page.getByRole('button',{name:/test charge/i}).tap();
 await page.getByRole('button',{name:/ground ball/i}).tap();
 await page.getByRole('button',{name:/test charge/i}).tap();
 await expect(page.locator('#score')).toHaveText('60');
 await expect(page.getByText(/all three electrostatics experiments/i)).toBeVisible();
});
