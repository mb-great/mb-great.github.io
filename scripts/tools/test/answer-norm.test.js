// node --test scripts/tools/test/answer-norm.test.js
// A letter is dated the day it is written, so a ready answer built on one day and opened on another must still count as unchanged.
const test = require('node:test'), assert = require('node:assert');
const { answerText, answerDiff } = require('../pages.js');

test('same words, other spacing: no change', () => assert.equal(answerDiff('a  b\n c', 'a b c'), ''));
test('the letter date moved on: no change', () =>
  assert.equal(answerDiff('[Bank] Date: 25 December 2026 Subject: late UPI', '[Bank] Date: 27 December 2026 Subject: late UPI'), ''));
test('single-digit day and other month: no change', () => assert.equal(answerDiff('Date: 1 March 2027 x', 'Date: 31 January 2027 x'), ''));
test('a real change still shows', () => assert.match(answerDiff('You get Rs 500', 'You get Rs 700'), /became/));
test('a date that is not the letter date still counts', () => assert.match(answerDiff('Claim by 25 December 2026', 'Claim by 27 December 2026'), /became/));
test('answerText folds spaces and masks only the letter date', () => assert.equal(answerText(' Date:  25 December 2026\nok '), 'Date: (today) ok'));
