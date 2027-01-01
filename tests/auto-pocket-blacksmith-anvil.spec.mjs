import {test,expect} from '@playwright/test';
test('320px Android touchscreen forges and quenches all three blades',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill("Pocket Blacksmith's Anvil");
  await page.getByRole('button',{name:"Play Pocket Blacksmith's Anvil",exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(9);
  const tap=async(i)=>controls.nth(i).tap();
  const forge=async(steps)=>{
    let force='light';
    for(const [zone,desired] of steps){
      await tap(zone);
      if(force!==desired){await tap(3);force=desired;}
      await tap(4);
    }
    // Three strikes cool 780°C steel to 675°C, already in the quench window.
    await tap(7);
  };
  await forge([[0,true],[1,false],[2,true]]);
  await forge([[2,false],[1,true],[0,false]]);
  await forge([[0,false],[1,true],[2,false]]);
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
test('Android touch controls can reset a blade after an incorrect strike',async({page})=>{
  await page.setViewportSize({width:320,height:680});await page.goto('/');
  await page.getByRole('searchbox',{name:'Search games'}).fill("Pocket Blacksmith's Anvil");
  await page.getByRole('button',{name:"Play Pocket Blacksmith's Anvil",exact:true}).tap();
  const controls=page.locator('#game-controls .control-btn');
  await expect(controls).toHaveCount(9);
  await controls.nth(1).tap();await controls.nth(4).tap();
  await controls.nth(8).tap();
  await expect(page.locator('#game-controls')).toContainText('RESET BLADE');
});
