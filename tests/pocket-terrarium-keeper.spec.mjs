import {test,expect} from '@playwright/test';

async function start(page){
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Terrarium Keeper');
  await page.getByRole('button',{name:'Play Pocket Terrarium Keeper'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Terrarium Keeper');
  return errors;
}

async function care(page,label){
  await page.getByRole('button',{name:label,exact:true}).tap();
}

test('balance all seven dawns with touch controls and grow a thriving terrarium',async({page})=>{
  const errors=await start(page);
  for(const careName of ['MIST','LAMP','VENT','MIST','LAMP','VENT','MIST']) await care(page,careName);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#best')).toHaveText('7');
  expect(errors).toEqual([]);
});

test('three stressed mornings end the week and allow a fresh touch-played run',async({page})=>{
  await start(page);
  for(const careName of ['LAMP','VENT','LAMP']) await care(page,careName);
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
  await care(page,'MIST');
  await expect(page.locator('#score')).toHaveText('1');
});

test('the canvas care zones also respond to a finger tap',async({page})=>{
  await start(page);
  await page.locator('#arena').tap({position:{x:88,y:420}});
  await expect(page.locator('#score')).toHaveText('1');
});
