import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../game-packs/auto-pocket-braille-workshop.js',import.meta.url),'utf8');
const codes={A:[1],C:[1,4],M:[1,3,4],P:[1,2,3,4],S:[2,3,4],T:[2,3,4,5],U:[1,3,6],N:[1,3,4,5]};
function create(){
  let metadata,factory,buttons=[];
  const window={PocketOddities:{register:(m,f)=>{metadata=m;factory=f;}}};
  vm.runInNewContext(source,{window},{timeout:1000});
  const state={score:0},result={outcome:null};
  const api={state,colors:{mint:'#79efc4',yellow:'#ffe18d',white:'#f7f7ff',muted:'#aab4c8'},
    art:{base(){},R(){},O(){},T(){},panel(){}},
    controls(value){buttons=value||[];},beep(){},
    addScore(n=1){state.score+=n;},
    finish(won,message){state.ended=true;result.outcome={won,message};}};
  const game=factory(api);game.init();
  return {game,state,result,metadata,buttons:()=>buttons};
}
function encode(run,word){
  for(const letter of word){
    for(const dot of codes[letter])run.game.action('dot-'+dot);
    run.game.action('submit');
  }
}

test('registers the six-dot Braille workshop and nine touch controls',()=>{
  const run=create();
  expect(run.metadata[0]).toBe('Pocket Braille Workshop');
  expect(run.metadata[1]).toBe('puzzle');
  expect(run.metadata[4]).toContain('left column (1, 2, 3)');
  expect(run.buttons()).toHaveLength(9);
});

test('encodes CAT, SUN and MAP for exactly 60 points',()=>{
  const run=create();
  encode(run,'CAT');expect(run.state.word).toBe(1);
  encode(run,'SUN');expect(run.state.word).toBe(2);
  encode(run,'MAP');
  expect(run.state.score).toBe(60);
  expect(run.result.outcome?.won).toBe(true);
});

test('three incorrect cells end the workshop',()=>{
  const run=create();
  run.game.action('dot-6');run.game.action('submit');
  run.game.action('dot-6');run.game.action('submit');
  run.game.action('dot-6');run.game.action('submit');
  expect(run.state.misses).toBe(3);
  expect(run.result.outcome?.won).toBe(false);
});

test('dot toggles and clear cell remove selected positions',()=>{
  const run=create();
  run.game.action('dot-1');run.game.action('dot-4');run.game.action('dot-1');
  expect(run.state.dots).toEqual([4]);
  run.game.action('clear');
  expect(run.state.dots).toEqual([]);
  expect(run.state.misses).toBe(0);
});

test('restart restores the first letter, score, timer and mistakes',()=>{
  const run=create();
  encode(run,'CAT');
  run.game.action('dot-2');run.game.action('submit');
  run.game.action('restart');
  expect(run.state.word).toBe(0);
  expect(run.state.letter).toBe(0);
  expect(run.state.dots).toEqual([]);
  expect(run.state.score).toBe(0);
  expect(run.state.misses).toBe(0);
  expect(run.state.t).toBe(120);
  expect(run.state.ended).toBe(false);
});

test('timer and explicit timeout end an unfinished workshop',()=>{
  const run=create();run.game.update(120);
  expect(run.result.outcome?.won).toBe(false);
  const second=create();second.game.timeout();
  expect(second.result.outcome?.won).toBe(false);
});

test('320px Android touchscreen encodes all three words with actual button taps',async ({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Braille Workshop');
  await page.getByRole('button',{name:'Play Pocket Braille Workshop',exact:true}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Braille Workshop');
  for(const word of ['CAT','SUN','MAP']){
    for(const letter of word){
      for(const dot of codes[letter]){
        await page.getByRole('button',{name:'DOT '+dot,exact:true}).tap();
      }
      await page.getByRole('button',{name:'SUBMIT CELL',exact:true}).tap();
    }
  }
  await expect(page.locator('#score')).toHaveText('60');
});
