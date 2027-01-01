import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-bookbinder.js',import.meta.url),'utf8');
const books=[{style:0,tension:2,glue:1},{style:1,tension:3,glue:2},{style:2,tension:2,glue:3}];
function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0},result={outcome:null};
  const api={state,colors:{},helpers:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))},
    art:{base(){},R(){},T(){},L(){}},controls(v){buttons=v??[];},
    addScore(v=1){state.score+=v;},finish(won,message){state.ended=true;result.outcome={won,message};},beep(){}};
  const game=factory(api);return {game,state,result,metadata,buttons:()=>buttons};
}
function finishBook(g,b){
  for(let i=0;i<b.style;i++)g.game.action('style-next');
  for(let i=1;i<b.tension;i++)g.game.action('tension-up');
  for(let i=0;i<b.glue;i++)g.game.action('glue-up');
  g.game.action('sew');g.game.action('glue');g.game.action('case-in');
}
test('compact Android touchscreen completes all three bindings',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Bookbinder',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');await expect(controls).toHaveCount(9);
  const tap=async(index,n=1)=>{for(let i=0;i<n;i++)await controls.nth(index).tap();};
  const book=async(style,tension,glue)=>{
    await tap(1,style);await tap(3,tension-1);await tap(5,glue);
    await tap(6);await tap(7);await tap(8);
  };
  await book(0,2,1);await book(1,3,2);await book(2,2,3);
  await expect(page.getByText(/Three sound bindings complete/i)).toBeVisible();
});
test('compact Android touchscreen handles a spoiled binding and restart',async({page})=>{
  await page.setViewportSize({width:360,height:740});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Bookbinder',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');await expect(controls).toHaveCount(9);
  await controls.nth(6).tap();await controls.nth(6).tap();await controls.nth(6).tap();
  await expect(page.getByText(/Three bindings were spoiled/i)).toBeVisible();
  await page.getByRole('button',{name:/Play again/i}).tap();
  await expect(controls).toHaveCount(9);
  await controls.nth(3).tap();await controls.nth(6).tap();await controls.nth(5).tap();await controls.nth(7).tap();await controls.nth(8).tap();
  await expect(page.getByText(/FIELD GUIDE/i)).toBeVisible();
});
