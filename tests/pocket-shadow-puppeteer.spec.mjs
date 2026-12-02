import {test,expect} from '@playwright/test';

async function start(page){
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Shadow Puppeteer');
  await page.getByRole('button',{name:'Play Pocket Shadow Puppeteer'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Shadow Puppeteer');
  return errors;
}
async function press(page,label){await page.getByRole('button',{name:label,exact:true}).tap();}
async function rotate(page,direction,count){
  for(let i=0;i<count;i++) await press(page,direction==='right'?'TURN RIGHT ↷':'↶ TURN LEFT');
}
async function cast(page){await press(page,'CAST SHADOW');}

test('rotate and cast all six moon poses with mobile touch controls',async({page})=>{
  const errors=await start(page);
  await rotate(page,'right',1);await cast(page);
  await rotate(page,'left',2);await cast(page);
  await rotate(page,'right',1);await cast(page);
  await rotate(page,'left',2);await cast(page);
  await rotate(page,'right',1);await cast(page);
  await rotate(page,'left',2);await cast(page);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#best')).toHaveText('6');
  expect(errors).toEqual([]);
});

test('three missed casts end the puppet show, then restart touch play',async({page})=>{
  await start(page);
  await cast(page);await cast(page);await cast(page);
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});

test('canvas zones accept a finger turn followed by a cast',async({page})=>{
  await start(page);
  await page.locator('#arena').tap({position:{x:278,y:392}});
  await page.locator('#arena').tap({position:{x:180,y:392}});
  await expect(page.locator('#score')).toHaveText('1');
});
