import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-steno-sprint.js',import.meta.url),'utf8');
const chords=[['K','A','T'],['T','O','P'],['A','S','K']];
function createGame(){
  let factory,metadata,buttons=[];
  const window={PocketOddities:{register:(meta,create)=>{metadata=meta;factory=create;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0,ended:false,elapsed:0};
  const result={outcome:null,draws:[]};
  const api={
    state,colors:{},
    art:{base(){},R(){},O(){},T(...args){result.draws.push(args);},L(){}},
    controls(value){buttons=value??[];},addScore(value=1){state.score+=value;},
    finish(won,message){state.ended=true;result.outcome={won,message};},beep(){}
  };
  result.metadata=metadata;result.game=factory(api);result.state=state;
  result.buttons=()=>buttons;result.result=result;return result;
}
function stroke(g,keys){keys.forEach(k=>g.game.action('key-'+k.toLowerCase()));g.game.action('enter');}

test('registers eight touch controls and transcribes all three chords',()=>{
  const g=createGame();g.game.init();
  expect(g.metadata[0]).toBe('Pocket Steno Sprint');
  expect(g.buttons().map(b=>b[1])).toEqual(['key-s','key-t','key-k','key-p','key-a','key-o','enter','clear']);
  expect(g.state.t).toBe(90);
  chords.forEach(chord=>stroke(g,chord));
  expect(g.result.outcome?.won).toBe(true);
  expect(g.state.score).toBe(60);
  g.game.draw();expect(g.result.draws.length).toBeGreaterThan(0);
});

test('clear removes a partial chord and wrong chords count as misstrokes',()=>{
  const g=createGame();g.game.init();
  g.game.action('key-k');g.game.action('clear');
  expect(g.state.pressed).toEqual([]);
  g.game.action('key-s');g.game.action('enter');
  expect(g.state.misses).toBe(1);expect(g.state.round).toBe(0);
});

test('three misstrokes end the shift',()=>{
  const g=createGame();g.game.init();
  for(let i=0;i<3;i++){g.game.action('key-s');g.game.action('enter');}
  expect(g.state.ended).toBe(true);
  expect(g.result.outcome?.won).toBe(false);
  expect(g.state.misses).toBe(3);
});

test('restart restores a clean shift after failure',()=>{
  const g=createGame();g.game.init();
  for(let i=0;i<3;i++){g.game.action('key-s');g.game.action('enter');}
  g.game.init();
  expect(g.state.ended).toBe(false);expect(g.state.score).toBe(0);
  expect(g.state.round).toBe(0);expect(g.state.misses).toBe(0);
  chords.forEach(chord=>stroke(g,chord));
  expect(g.result.outcome?.won).toBe(true);
});

test('timeout ends the shift and unknown actions are ignored',()=>{
  const g=createGame();g.game.init();
  g.game.action('unknown');expect(g.state.pressed).toEqual([]);
  g.game.timeout();expect(g.result.outcome?.won).toBe(false);
});

test('compact Android touchscreen transcribes all three words',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('button',{name:'Play Pocket Steno Sprint',exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(8);
  const tap=async(label)=>controls.filter({hasText:label}).tap();
  for(const key of ['K','A','T'])await tap(key+' KEY');
  await tap('ENTER');
  for(const key of ['T','O','P'])await tap(key+' KEY');
  await tap('ENTER');
  for(const key of ['A','S','K'])await tap(key+' KEY');
  await tap('ENTER');
  await expect(page.getByText(/Three clean chords\. Your newsroom transcript is filed!/i)).toBeVisible();
});
