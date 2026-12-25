import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-sushi-rollwright.js',import.meta.url),'utf8');
const recipes=[
  ['rice-white','fill-salmon','finish-roe'],
  ['rice-brown','fill-cucumber','finish-sesame'],
  ['rice-white','fill-tuna','finish-scallion']
];
function setup(){
  let metadata,factory,outcome=null;
  const state={score:0,ended:false};
  const api={
    state,
    colors:{pink:'#ff9aaa',white:'#fff',mint:'#8fe0c2'},
    art:Object.fromEntries(['base','R','O','L','T'].map(k=>[k,()=>{}])),
    controls(rows){api.buttons=rows;},
    addScore(n=1){state.score+=n;},
    beep(){},
    finish(won,message){if(state.ended)return;state.ended=true;outcome={won,message};}
  };
  vm.runInNewContext(source,{window:{PocketOddities:{register(m,f){metadata=m;factory=f;}}}},{timeout:1000});
  const game=factory(api);game.init();
  return{game,state,api,metadata,outcome:()=>outcome};
}
function serve(g,recipe){for(const step of recipe)g.game.action(step);g.game.action('roll');}
test('registers a sushi assembly strategy with accessible ingredient and service controls',()=>{
  const g=setup();g.game.draw();
  expect(g.metadata.slice(0,2)).toEqual(['Pocket Sushi Rollwright','strategy']);
  expect(g.api.buttons.map(x=>x[1])).toContain('roll');
  expect(g.api.buttons).toHaveLength(12);
});
test('serves all three exact maki recipes for a perfect 60-point shift',()=>{
  const g=setup();for(const recipe of recipes)serve(g,recipe);
  expect(g.outcome()?.won).toBe(true);expect(g.state.order).toBe(3);expect(g.state.score).toBe(60);
});
test('requires all three recipe stages before rolling',()=>{
  const g=setup();g.game.action('rice-white');g.game.action('roll');
  expect(g.state.errors).toBe(0);expect(g.state.order).toBe(0);expect(g.state.score).toBe(0);
});
test('rejects an incorrect roll and clears its ingredients for a retry',()=>{
  const g=setup();serve(g,['rice-brown','fill-salmon','finish-roe']);
  expect(g.state.errors).toBe(1);expect(g.state.order).toBe(0);
  expect(g.state.recipe).toEqual({rice:'',filling:'',finish:''});
});
test('three incorrect rolls end the dinner shift',()=>{
  const g=setup();
  for(let i=0;i<3;i++)serve(g,['rice-brown','fill-avocado','finish-scallion']);
  expect(g.outcome()?.won).toBe(false);expect(g.state.errors).toBe(3);
});
test('clear and restart reset the recipe without losing the current ticket',()=>{
  const g=setup();g.game.action('rice-white');g.game.action('fill-salmon');g.game.action('clear');
  expect(g.state.recipe).toEqual({rice:'',filling:'',finish:''});
  serve(g,recipes[0]);g.game.action('restart');
  expect(g.state.order).toBe(0);expect(g.state.score).toBe(0);expect(g.state.errors).toBe(0);
  expect(g.state.remaining).toBe(105);expect(g.state.ended).toBe(false);
});
test('timeout ends an unfinished service',()=>{
  const g=setup();g.game.update(106);
  expect(g.outcome()?.won).toBe(false);expect(g.state.remaining).toBe(0);
});
test('compact Android touchscreen serves all three rolls using actual control taps',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Sushi Rollwright');
  await page.getByRole('button',{name:'Play Pocket Sushi Rollwright',exact:true}).tap();
  const controls=['WHITE RICE','SALMON','ROE','ROLL & CUT','BROWN RICE','CUCUMBER','SESAME','ROLL & CUT','WHITE RICE','TUNA','SCALLION','ROLL & CUT'];
  for(const label of controls)await page.getByRole('button',{name:label,exact:true}).tap();
  await expect(page.locator('#score')).toHaveText('60');
});
