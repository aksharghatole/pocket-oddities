import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../game-packs/auto-pocket-film-colorist.js',import.meta.url),'utf8');
const scenes=[{r:70,g:55,b:40},{r:45,g:35,b:80},{r:35,g:65,b:85}];
function setup(){
  let metadata,factory;const window={PocketOddities:{register(m,f){metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false},result={value:null},buttons=[],drawn=[];
  const art=Object.fromEntries(['base','R','O','panel'].map(k=>[k,()=>{}]));art.T=(...args)=>drawn.push(args);
  const api={state,art,
    colors:{yellow:'#ff0',white:'#fff'},controls(rows){buttons.push(...rows);},
    addScore(n=1){state.score+=n;},beep(){},finish(won,message){state.ended=true;result.value={won,message};}};
  const game=factory(api);game.init();return{metadata,state,result,buttons,game,drawn};
}
function tune(g,target){
  for(const c of ['r','g','b']){
    while(g.state[c]>target[c])g.game.action(c+'-down');
    while(g.state[c]<target[c])g.game.action(c+'-up');
  }
  g.game.action('submit');
}
test('registers the film grading puzzle and accessible controls',()=>{
  const g=setup();expect(g.metadata.slice(0,2)).toEqual(['Pocket Film Colorist','puzzle']);
  expect(g.buttons.map(x=>x[1])).toEqual(['r-down','r-up','g-down','g-up','b-down','b-up','submit','restart']);
});
test('shows the director RGB reference beside the live grade',()=>{
  const g=setup();g.game.draw();expect(g.drawn.some(x=>x[0]==='REF R70 G55 B40')).toBe(true);
});
test('matches all three director references for 60 points',()=>{
  const g=setup();for(const scene of scenes)tune(g,scene);
  expect(g.state.scene).toBe(3);expect(g.state.score).toBe(60);expect(g.result.value.won).toBe(true);
});
test('rejects an incorrect grade and identifies the channels to adjust',()=>{
  const g=setup();g.game.action('submit');expect(g.state.errors).toBe(1);expect(g.state.scene).toBe(0);
  tune(g,scenes[0]);expect(g.state.scene).toBe(1);
});
test('three missed frames end the session',()=>{
  const g=setup();for(let i=0;i<3;i++)g.game.action('submit');
  expect(g.state.errors).toBe(3);expect(g.result.value.won).toBe(false);
});
test('RGB controls stay within zero and one hundred',()=>{
  const g=setup();for(let i=0;i<20;i++){g.game.action('r-down');g.game.action('g-up');g.game.action('b-up');}
  expect(g.state.r).toBe(0);expect(g.state.g).toBe(100);expect(g.state.b).toBe(100);
});
test('restart resets frame, channels, errors, score and timer',()=>{
  const g=setup();tune(g,scenes[0]);g.game.action('submit');g.game.action('restart');
  expect(g.state.scene).toBe(0);expect([g.state.r,g.state.g,g.state.b]).toEqual([50,50,50]);
  expect(g.state.errors).toBe(0);expect(g.state.score).toBe(0);expect(g.state.remaining).toBe(110);
});
test('timer expires an unfinished grading session',()=>{
  const g=setup();for(let i=0;i<440;i++)g.game.update(.25);
  expect(g.result.value.won).toBe(false);
});
test('unknown and post-finish actions do not change the grade',()=>{
  const g=setup();g.game.action('mystery');expect(g.state.errors).toBe(0);
  g.game.timeout();g.game.action('r-up');expect(g.state.r).toBe(50);
});
test('compact Android touchscreen grades all three frames using real taps',async({page})=>{
  await page.setViewportSize({width:320,height:700});await page.goto('/');
  await page.getByRole('searchbox').fill('Pocket Film Colorist');
  await page.getByRole('button',{name:'Play Pocket Film Colorist',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Film Colorist');
  const steps=[
    [['RED +',4],['GREEN +',1],['BLUE −',2]],
    [['RED −',1],['GREEN −',3],['BLUE +',6]],
    [['RED −',3],['GREEN +',3],['BLUE +',7]]
  ];
  for(const frame of steps){
    for(const [label,count] of frame)for(let i=0;i<count;i++)await page.getByRole('button',{name:label,exact:true}).tap();
    await page.getByRole('button',{name:'SUBMIT FRAME',exact:true}).tap();
  }
  await expect(page.locator('#score')).toHaveText('60');
});
