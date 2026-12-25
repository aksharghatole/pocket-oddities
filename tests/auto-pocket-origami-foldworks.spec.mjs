import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-origami-foldworks.js',import.meta.url),'utf8');
function boot(){
  let factory,metadata,buttons=[],outcome=null,state=null;
  const api={get state(){return state;},colors:{yellow:'#ff0',white:'#fff',mint:'#0f0',muted:'#888',pink:'#f0a'},art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),controls(v){buttons=v;},addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;outcome={won,message};}};
  vm.runInNewContext(source,{window:{PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}}},{timeout:1000});
  const game=factory(api);state={score:0,ended:false,elapsed:0};game.init();
  return{game,state,buttons:()=>buttons,metadata:()=>metadata,outcome:()=>outcome};
}
const rounds=[['left','top','right'],['right','bottom','left'],['top','left','bottom']];
test('registers one game and initializes four large fold controls',()=>{const g=boot();expect(g.metadata()[0]).toBe('Pocket Origami Foldworks');expect(g.buttons()).toHaveLength(4);g.game.draw();});
test('three crease plans complete all models for 60 points',()=>{const g=boot();for(const round of rounds)for(const fold of round)g.game.action(fold);expect(g.state.stage).toBe(3);expect(g.state.score).toBe(60);expect(g.outcome()?.won).toBe(true);});
test('wrong crease resets the current model and three mistakes end the workshop',()=>{const g=boot();g.game.action('right');expect(g.state.step).toBe(0);expect(g.state.misses).toBe(1);g.game.action('bottom');g.game.action('top');expect(g.outcome()?.won).toBe(false);});
test('unknown actions and terminal input cannot alter the fold sequence',()=>{const g=boot();g.game.action('diagonal');expect(g.state.step).toBe(0);g.game.timeout();g.game.action('left');expect(g.outcome()?.won).toBe(false);});
test('compact Android touch flow folds all three models with controls and canvas edge taps',async({page})=>{await page.setViewportSize({width:320,height:700});await page.goto('/');await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Origami Foldworks');await page.getByRole('button',{name:'Play Pocket Origami Foldworks',exact:true}).tap();const canvas=page.locator('#arena'),box=await canvas.boundingBox();const zones={left:[45,200],right:[315,200],top:[180,180],bottom:[180,300]};for(let r=0;r<rounds.length;r++){for(const fold of rounds[r]){if(r===0){const label={left:'FOLD LEFT',right:'FOLD RIGHT',top:'FOLD TOP',bottom:'FOLD BOTTOM'}[fold];await page.getByRole('button',{name:new RegExp(label)}).tap();}else{const [x,y]=zones[fold];await canvas.tap({position:{x:box.width*x/360,y:box.height*y/450}});}}}await expect(page.locator('#score')).toHaveText('60');await expect(page.locator('#overlay-message')).toContainText(/three paper creations/i);});
