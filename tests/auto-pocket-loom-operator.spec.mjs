import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-loom-operator.js',import.meta.url),'utf8');
const patterns=[
 [['AMBER','TEAL','AMBER','VIOLET'],['TEAL','TEAL','CORAL','AMBER'],['VIOLET','AMBER','CORAL','TEAL'],['CORAL','VIOLET','TEAL','AMBER']],
 [['TEAL','CORAL','VIOLET','TEAL'],['AMBER','VIOLET','AMBER','CORAL'],['CORAL','TEAL','AMBER','VIOLET'],['VIOLET','CORAL','TEAL','CORAL']],
 [['VIOLET','AMBER','TEAL','CORAL'],['CORAL','CORAL','AMBER','TEAL'],['TEAL','VIOLET','CORAL','AMBER'],['AMBER','TEAL','VIOLET','VIOLET']]
];
function boot(){
 let metadata,factory,buttons=[],outcome=null;
 const state={score:0,ended:false};
 const api={state,art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
  controls(v){buttons=v;},beep(){},addScore(n=1){state.score+=n;},
  finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}};
 vm.runInNewContext(source,{window:{PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}}},{timeout:1000});
 const game=factory(api);game.init();return{game,state,metadata,buttons,outcome:()=>outcome};
}
function weaveRow(g,row){for(const yarn of row)g.game.action('yarn-'+yarn);g.game.action('weave');}
test('registers the loom with four yarns, weave and restart controls',()=>{
 const g=boot();expect(g.metadata[0]).toBe('Pocket Loom Operator');expect(g.buttons).toHaveLength(6);expect(g.state.remaining).toBe(120);
});
test('weaves all twelve rows across three distinct tapestries',()=>{
 const g=boot();for(const panel of patterns)for(const row of panel)weaveRow(g,row);
 expect(g.outcome()?.won).toBe(true);expect(g.state.score).toBe(60);
});
test('rejects a wrong yarn and clears the current row',()=>{
 const g=boot();g.game.action('yarn-CORAL');expect(g.state.thread).toEqual([]);expect(g.state.strikes).toBe(1);
});
test('cannot weave an incomplete row',()=>{
 const g=boot();g.game.action('yarn-AMBER');g.game.action('weave');expect(g.state.row).toBe(0);expect(g.state.strikes).toBe(0);
});
test('three mistakes end the workshop',()=>{
 const g=boot();for(let i=0;i<3;i++)g.game.action('yarn-CORAL');
 expect(g.outcome()?.won).toBe(false);expect(g.state.strikes).toBe(3);
});
test('restart clears score, row, strikes and elapsed shift',()=>{
 const g=boot();weaveRow(g,patterns[0][0]);g.game.action('restart');
 expect(g.state.score).toBe(0);expect(g.state.row).toBe(0);expect(g.state.strikes).toBe(0);expect(g.state.remaining).toBe(120);
});
test('timeout ends an unfinished weaving shift',()=>{
 const g=boot();for(let i=0;i<120;i++)g.game.update(1);expect(g.outcome()?.won).toBe(false);
});
test('draw is safe before and after victory',()=>{
 const g=boot();g.game.draw();for(const panel of patterns)for(const row of panel)weaveRow(g,row);g.game.draw();expect(g.outcome()?.won).toBe(true);
});
test('Android compact touchscreen can weave all three tapestries',async({page})=>{
 await page.setViewportSize({width:320,height:680});await page.goto('/');
 await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Loom Operator');
 await page.getByRole('button',{name:'Play Pocket Loom Operator',exact:true}).tap();
 for(const panel of patterns)for(const row of panel){
  for(const yarn of row)await page.getByRole('button',{name:yarn,exact:true}).tap();
  await page.getByRole('button',{name:'WEAVE ROW',exact:true}).tap();
 }
 await expect(page.locator('#score')).toHaveText('60');
});
