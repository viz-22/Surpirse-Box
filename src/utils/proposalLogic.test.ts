import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADORED_QUALITIES,
  buildShareUrl,
  computeNextNoPosition,
  DEFAULT_PROPOSAL_CONFIG,
  getLoveMeterState,
  getNoScale,
  getPleaMessage,
  getTeddyMoodFromNoCount,
  getYesScale,
  isCryStormMilestone,
  parseShareParams,
  rectsOverlap,
  STAR_UNIVERSE_MESSAGES,
} from './proposalLogic';

test('computeNextNoPosition stays inside bounds and never overlaps Yes button', () => {
  const stageWidth = 520;
  const stageHeight = 280;
  const buttonWidth = 136;
  const buttonHeight = 46;
  const yesRect = { x: 140, y: 110, width: 170, height: 50 };

  let currentX: number | null = 320;
  let currentY: number | null = 110;
  let seed = 0.27;
  const rng = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  for (let i = 0; i < 20; i += 1) {
    const next = computeNextNoPosition({
      stageWidth,
      stageHeight,
      buttonWidth,
      buttonHeight,
      currentX,
      currentY,
      yesRect,
      padding: 12,
      minDistance: 60,
      rng,
    });

    assert.ok(next.x >= 12);
    assert.ok(next.y >= 12);
    assert.ok(next.x + buttonWidth <= stageWidth - 12);
    assert.ok(next.y + buttonHeight <= stageHeight - 12);
    assert.equal(
      rectsOverlap({ x: next.x, y: next.y, width: buttonWidth, height: buttonHeight }, yesRect, 14),
      false,
    );
    currentX = next.x;
    currentY = next.y;
  }
});

test('NO click challenge follows exact sequence through 1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 15', () => {
  assert.equal(getPleaMessage(1, 'Raya'), 'Hehe, try again, sweetheart!');
  assert.equal(getPleaMessage(2, 'Raya'), 'Are you really sure, Raya? 🥺');
  assert.equal(getPleaMessage(3, 'Raya'), "DON'T DO IT BABE! 😭");
  assert.equal(getPleaMessage(4, 'Raya'), "You're making this difficult for me!");
  assert.equal(getPleaMessage(5, 'Raya'), 'BABEEEE... PLEASE! ❤️');
  assert.ok(getPleaMessage(6, 'Raya').includes('😭'));
  assert.equal(getPleaMessage(7, 'Raya'), "Sweetheart, you're going to get tired before I do!");
  assert.equal(getPleaMessage(8, 'Raya'), "Raya, my heart can't handle this!");
  assert.equal(getPleaMessage(9, 'Raya'), '9 TIMES?! BABE, WHAT ARE YOU DOING TO ME?! 😭');
  assert.equal(getPleaMessage(12, 'Raya'), '12 TIMES?! BABE, WHAT ARE YOU DOING TO ME?! 😭');
  assert.equal(getPleaMessage(15, 'Raya'), '15 TIMES?! BABE, WHAT ARE YOU DOING TO ME?! 😭');

  assert.equal(isCryStormMilestone(3), true);
  assert.equal(isCryStormMilestone(6), true);
  assert.equal(isCryStormMilestone(9), true);
  assert.equal(isCryStormMilestone(12), true);
  assert.equal(isCryStormMilestone(5), false);

  assert.equal(getTeddyMoodFromNoCount(0), 'hopeful');
  assert.equal(getTeddyMoodFromNoCount(3), 'crying');
  assert.equal(getTeddyMoodFromNoCount(5), 'sad');
  assert.equal(getYesScale(20), 1.24);
  assert.equal(getNoScale(20), 0.84);
});

test('Infinite Love Meter transitions through 0, 25, 50, 75, and breaks scale at 100', () => {
  assert.equal(getLoveMeterState(0).message, 'Excuse me?! 😂');
  assert.equal(getLoveMeterState(25).message, 'A little more than that!');
  assert.equal(getLoveMeterState(50).message, 'Getting warmer!');
  assert.equal(getLoveMeterState(75).message, "Now you're understanding!");

  const maxState = getLoveMeterState(100);
  assert.equal(maxState.message, "You haven't even scratched the surface!");
  assert.equal(maxState.brokenScale, true);
  assert.equal(maxState.errorTitle, 'ERROR 404: LOVE LIMIT NOT FOUND.');
});

test('10 adored qualities and 9 starry universe messages exist cleanly', () => {
  assert.equal(ADORED_QUALITIES.length, 10);
  assert.equal(STAR_UNIVERSE_MESSAGES.length, 9);
  assert.equal(DEFAULT_PROPOSAL_CONFIG.recipientName, 'Raya');
  assert.equal(DEFAULT_PROPOSAL_CONFIG.senderName, 'Vizzy');
});

test('share URL round-trips custom Raya/Vizzy fields', () => {
  const url = buildShareUrl('https://example.com', '/', {
    recipientName: 'Raya',
    senderName: 'Vizzy',
    paragraphs: ['Custom line'],
  });
  const parsed = parseShareParams(new URL(url).search);
  assert.deepEqual(parsed.paragraphs, ['Custom line']);
});
