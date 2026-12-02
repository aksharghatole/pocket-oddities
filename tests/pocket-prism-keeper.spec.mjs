import {test,expect} from '@playwright/test';

async function start(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Prism Keeper');
  await page.getByRole('button',{name:'Play Pocket Prism Keeper'}).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Prism Keeper');
}
async function press(page,label){
  await page.getByRole('button',{name:label,exact:true}).tap();
}

test('route all six beams by touch and relight the lighthouse',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await start(page);

  // The receiver sequence is slash, backslash, backslash, slash, backslash, slash.
  // A wrong orientation costs a miss but leaves this receiver available to retry.
  await press(page,'TURN MIRROR');
  await press(page,'SEND LIGHT');
  await press(page,'SEND LIGHT');

  // Flip the mirror with touch controls where a backslash is required.
  for(const mode of [1,1,0,1,0]){
    if(mode===1)await press(page,'TURN MIRROR');
    await press(page,'SEND LIGHT');
  }

  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#best')).toHaveText('48');
  expect(errors).toEqual([]);
});

test('three misplaced beams end the shift and restart cleanly',async({page})=>{
  await start(page);
  for(let miss=0;miss<3;miss++){
    await press(page,'TURN MIRROR');
    await press(page,'SEND LIGHT');
  }
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').tap();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
