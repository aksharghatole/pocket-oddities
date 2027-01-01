import {test,expect} from '@playwright/test';
async function launch(page){
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill('Pocket Guitar Intonator');
  await page.getByRole('button',{name:'Play Pocket Guitar Intonator'}).click();
  await expect(page.locator('#game-title')).toHaveText('Pocket Guitar Intonator');
}
async function action(page,name){await page.getByRole('button',{name,exact:true}).click();}
test('calibrates all six strings using touch-sized controls',async({page})=>{
  await launch(page);
  const strings=[
    ['STRING 1 · LOW E', [['SADDLE IN',2]]],
    ['STRING 2 · A', [['SADDLE OUT',1]]],
    ['STRING 3 · D', [['SADDLE OUT',2]]],
    ['STRING 4 · G', [['SADDLE IN',1]]],
    ['STRING 5 · B', [['SADDLE OUT',2]]],
    ['STRING 6 · HIGH E', [['SADDLE IN',2]]]
  ];
  for(const [label,steps] of strings){
    await action(page,label);
    for(const [button,count] of steps)for(let i=0;i<count;i++)await action(page,button);
    await action(page,'TEST OCTAVE');
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
test('three incorrect octave checks end the setup and restart clears progress',async({page})=>{
  await launch(page);
  await action(page,'TEST OCTAVE');
  await action(page,'TEST OCTAVE');
  await action(page,'TEST OCTAVE');
  await expect(page.locator('#overlay-title')).toHaveText('Round over');
  await page.locator('#restart-btn').click();
  await expect(page.locator('#game-overlay')).toBeHidden();
  await expect(page.locator('#score')).toHaveText('0');
});
