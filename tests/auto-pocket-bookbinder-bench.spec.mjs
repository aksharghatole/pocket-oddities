import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-bookbinder-bench.js',import.meta.url),'utf8');
function boot(){
 let metadata,factory,buttons=[];
 const window={PocketOddities:{register(meta,create){metadata=meta;factory=create;}}};
 vm.runInNewContext(source,{window},{timeout:1000});
 const state={score:0,ended:false},outcome={value:null};
 const api={state,colors:{yellow:'#ff0',mint:'#0f0',white:'#fff'},art:{base(){},R(){},O(){},S(){},L(){},T(){}},
  controls(value){buttons=value??[];},addScore(value=1){state.score+=value;},beep(){},
  finish(won,message){state.ended=true;outcome.value={won,message};}};
 const game=factory(api);game.init();return{metadata,state,game,buttons,outcome};
}
function bind(g,thread){g.game.action(thread);for(const step of ['fold','align','sew','press'])g.game.action(step);}
test('registers the bookbinding workflow and large touch controls',()=>{
 const g=boot();expect(g.metadata.slice(0,2)).toEqual(["Pocket Bookbinder's Bench",'puzzle']);
 expect(g.buttons.map(x=>x[1])).toEqual(['linen','waxed','silk','fold','align','sew','press','restart']);
 expect(g.state.volume).toBe(0);expect(g.state.remaining).toBe(105);
});
test('restores all three volumes with their correct thread and binding sequence',()=>{
 const g=boot();bind(g,'linen');expect(g.state.volume).toBe(1);
 bind(g,'waxed');expect(g.state.volume).toBe(2);
 bind(g,'silk');expect(g.outcome.value?.won).toBe(true);expect(g.state.score).toBe(198);
});
test('rejects the wrong thread and out-of-order binding steps',()=>{
 const g=boot();g.game.action('silk');expect(g.state.mistakes).toBe(1);
 g.game.action('linen');g.game.action('sew');expect(g.state.mistakes).toBe(2);
 g.game.action('align');g.game.action('press');expect(g.outcome.value?.won).toBe(false);
});
test('restart clears errors and timeout ends the shift',()=>{
 const g=boot();bind(g,'linen');expect(g.state.score).toBe(76);g.game.action('restart');
 expect(g.state.volume).toBe(0);expect(g.state.mistakes).toBe(0);expect(g.state.thread).toBe(null);expect(g.state.score).toBe(0);
 g.game.update(106);expect(g.outcome.value?.won).toBe(false);
});
test('Android compact touchscreen completes a volume using tap controls',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill("Pocket Bookbinder's Bench");
 await page.getByRole('button',{name:"Play Pocket Bookbinder's Bench",exact:true}).tap();
 for(const name of ['LINEN THREAD','FOLD SIGNATURES','ALIGN SPINE','SEW SIGNATURES','PRESS COVER'])await page.getByRole('button',{name,exact:true}).tap();
 await expect(page.locator('#score')).toHaveText('76');
 await expect(page.locator('#game-title')).toHaveText("Pocket Bookbinder's Bench");
});
