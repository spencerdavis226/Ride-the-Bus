import { test, expect } from '@playwright/test';
import { startGame, defaultSettings, applyDealGuess, continueDeal, flipNextTableCard, continueTable, startBus } from '../src/game/engine';
import type { GameState } from '../src/game/state';

const url = process.env.RTB_TEST_URL ?? 'http://127.0.0.1:5174/Ride-the-Bus/';
function fixtures() {
  let state = startGame({ ...defaultSettings, playerNames: ['Alexandra', 'Sam', 'Jordan', 'Taylor', 'Morgan', 'Riley'], themePreference: 'poker' }, () => 0.42);
  const deal = state;
  while (state.phase === 'deal') state = state.deal.awaitingContinue ? continueDeal(state) : applyDealGuess(state, 'red');
  const table = state;
  while (!state.table.completed) state = flipNextTableCard(state);
  state = continueTable(state);
  // Also exercise a long rider list, retaining the valid dealt hands.
  const busIntro = { ...table, phase: 'busIntro' as const };
  const bus = startBus(busIntro, () => 0.42);
  const gameOver: GameState = { ...bus, phase: 'gameOver', gameOverReason: 'emptyBus' };
  return { deal, table, busIntro, bus, gameOver };
}
for (const viewport of [{width:390,height:844}, {width:375,height:667}, {width:768,height:1024}, {width:1024,height:768}, {width:820,height:1180}, {width:1180,height:820}, {width:1024,height:1366}, {width:1366,height:1024}, {width:507,height:768}]) {
  test(`all phases fit ${viewport.width}x${viewport.height}`, async ({page}) => {
    await page.setViewportSize(viewport);
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    for (const [phase, state] of Object.entries(fixtures())) {
      await page.evaluate(state => localStorage.setItem('ride-the-bus.activeGame.v1', JSON.stringify(state)), state);
      await page.reload();
      await expect(page.locator('.app-shell')).toHaveAttribute('data-phase', phase);
      await expect(page.locator('.landscape-blocker')).toBeHidden();
      const action = page.locator('.deal-action-zone button').first();
      await expect(action).toBeVisible();
      const box = await action.boundingBox();
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height + 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
      if (phase === 'deal') {
        await page.getByRole('button', {name:'Red', exact:true}).click();
        await expect(page.getByRole('button', {name:'Next', exact:true})).toBeVisible();
      }
      if (phase === 'table') {
        await page.getByRole('button', {name:/Flip Card/}).click();
        await expect(page.getByRole('button', {name:'Next Card', exact:true})).toBeVisible();
        await page.getByRole('button', {name:'Table view', exact:true}).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.getByRole('dialog')).toBeHidden();
      }
      // Let staggered card and rider entrances settle before visual inspection.
      await page.waitForTimeout(900);
      await page.screenshot({path:`/tmp/rtb-${viewport.width}-${phase}.png`});
    }
    expect(errors).toEqual([]);
  });
}
test('setup, install instructions and drawer focus survive editing', async ({page}) => {
  await page.setViewportSize({width:820,height:1180});
  await page.goto(url + '?showInstallPrompt');
  await page.getByRole('textbox', {name:'Player 1 name'}).fill('Alex');
  // Safari does not focus buttons on pointer clicks; exercise keyboard entry explicitly.
  await page.getByRole('button', {name:/Show instructions/}).focus();
  await page.getByRole('button', {name:/Show instructions/}).press('Enter');
  await expect(page.getByRole('dialog')).toContainText('Open as Web App');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', {name:/Show instructions/})).toBeFocused();
  await page.getByRole('button', {name:'Start Game', exact:true}).click();
  await page.getByRole('button', {name:'Players', exact:true}).focus();
  await page.getByRole('button', {name:'Players', exact:true}).press('Enter');
  const input = page.getByRole('dialog').getByRole('textbox').first();
  await input.fill('Morgan');
  await expect(input).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', {name:'Players', exact:true})).toBeFocused();
});

test('rotation keeps the current turn and reduced motion remains playable', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:820,height:1180});
  await page.goto(url);
  await page.getByRole('button', {name:'Start Game', exact:true}).click();
  await page.getByRole('button', {name:'Red', exact:true}).click();
  const before = await page.evaluate(() => localStorage.getItem('ride-the-bus.activeGame.v1'));
  await page.setViewportSize({width:1180,height:820});
  await expect(page.getByRole('button', {name:'Next', exact:true})).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('ride-the-bus.activeGame.v1'))).toBe(before);
  await page.getByRole('button', {name:'Next', exact:true}).click();
  await expect(page.getByRole('button', {name:'Higher', exact:true})).toBeVisible();
});
