import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Verdict } from '../../shared/exception.ts';
import {
  getActiveChallenge,
  getAllCatalogChallenges,
  getBonusChallengeForFamily,
  getChallengeById,
  getChallengeForDate,
  toPublicChallengeData,
} from './challenges.ts';
import {
  evaluateExam,
  evaluateExperiment,
  evaluateSpecimen,
} from './ruleEngine.ts';
import { computeUpdatedStreak, formatCommunityStats } from './statsUtils.ts';

const oppositeVerdict = (verdict: Verdict): Verdict =>
  verdict === 'accepted' ? 'rejected' : 'accepted';

void describe('The Exception server-side rule engine', async () => {
  const challenge = getChallengeForDate(new Date('2026-12-07T00:00:00Z'));

  await it('accepts specimens that satisfy the hidden numbers rule', () => {
    const acceptedIds = ['num-1', 'num-3', 'num-5', 'num-7'];

    for (const specimenId of acceptedIds) {
      const outcome = evaluateExperiment(challenge, specimenId);
      assert.equal(outcome.ok, true);
      if (outcome.ok) {
        assert.equal(outcome.result.challengeId, challenge.id);
        assert.equal(outcome.result.specimenId, specimenId);
        assert.equal(outcome.result.verdict, 'accepted');
      }
    }
  });

  await it('rejects specimens that violate the hidden numbers rule', () => {
    const rejectedIds = ['num-2', 'num-4', 'num-6', 'num-8'];

    for (const specimenId of rejectedIds) {
      const outcome = evaluateExperiment(challenge, specimenId);
      assert.equal(outcome.ok, true);
      if (outcome.ok) {
        assert.equal(outcome.result.challengeId, challenge.id);
        assert.equal(outcome.result.specimenId, specimenId);
        assert.equal(outcome.result.verdict, 'rejected');
      }
    }
  });

  await it('rejects invalid, empty, or non-testable specimen IDs', () => {
    const invalidIds = ['', '   ', 'does-not-exist', 'num-seed-1', 'num-exam-1'];

    for (const invalidId of invalidIds) {
      const outcome = evaluateExperiment(challenge, invalidId);
      assert.equal(outcome.ok, false);
      if (!outcome.ok) {
        assert.ok(outcome.error.length > 0);
      }
    }
  });

  await it('produces consistent verdicts across repeated evaluations', () => {
    for (const specimen of challenge.specimens) {
      const first = evaluateExperiment(challenge, specimen.id);
      const second = evaluateExperiment(challenge, specimen.id);
      const third = evaluateExperiment(challenge, specimen.id);

      assert.deepEqual(first, second);
      assert.deepEqual(second, third);
    }
  });

  await it('validates that all initial clues match the hidden rule', () => {
    assert.ok(challenge.seeds.accepted.length > 0);
    assert.ok(challenge.seeds.rejected.length > 0);

    for (const seed of challenge.seeds.accepted) {
      assert.equal(
        evaluateSpecimen(challenge, seed),
        'accepted',
        `Expected accepted seed ${seed.id} (${seed.label}) to be accepted`
      );
    }

    for (const seed of challenge.seeds.rejected) {
      assert.equal(
        evaluateSpecimen(challenge, seed),
        'rejected',
        `Expected rejected seed ${seed.id} (${seed.label}) to be rejected`
      );
    }
  });

  await it('strips private rule fields from public challenge data', () => {
    const publicData = toPublicChallengeData(challenge);

    assert.equal(publicData.id, challenge.id);
    assert.equal(publicData.family, 'numbers');
    assert.equal(publicData.examSpecimens.length, 4);
    assert.equal('ruleId' in publicData, false);
    assert.equal('ruleTitle' in publicData, false);
    assert.equal('ruleExplanation' in publicData, false);
    assert.equal('evaluate' in publicData, false);
    const activeToday = getActiveChallenge();
    assert.equal(getChallengeById(activeToday.id)?.id, activeToday.id);
    assert.equal(getChallengeById('EXC-999'), undefined);
  });

  await it('passes Final Exam when all predictions match and reveals the rule', () => {
    const perfectAnswers = challenge.examSpecimens.map((specimen) => ({
      specimenId: specimen.id,
      prediction: evaluateSpecimen(challenge, specimen),
    }));

    const outcome = evaluateExam(challenge, perfectAnswers, 1);
    assert.equal(outcome.ok, true);
    if (outcome.ok) {
      assert.equal(outcome.result.passed, true);
      assert.equal(outcome.result.correctCount, 4);
      assert.equal(outcome.result.totalCount, 4);
      assert.equal(outcome.result.ruleTitle, challenge.ruleTitle);
      assert.equal(outcome.result.ruleExplanation, challenge.ruleExplanation);
    }
  });

  await it('withholds the secret rule on a failed non-final exam attempt and reveals it on the final attempt', () => {
    const wrongAnswers = challenge.examSpecimens.map((specimen) => ({
      specimenId: specimen.id,
      prediction: oppositeVerdict(evaluateSpecimen(challenge, specimen)),
    }));

    const firstAttempt = evaluateExam(challenge, wrongAnswers, 1);
    assert.equal(firstAttempt.ok, true);
    if (firstAttempt.ok) {
      assert.equal(firstAttempt.result.passed, false);
      assert.equal(firstAttempt.result.correctCount, 0);
      assert.equal(firstAttempt.result.ruleTitle, undefined);
      assert.equal(firstAttempt.result.ruleExplanation, undefined);
    }

    const finalAttempt = evaluateExam(
      challenge,
      wrongAnswers,
      challenge.maxExamAttempts
    );
    assert.equal(finalAttempt.ok, true);
    if (finalAttempt.ok) {
      assert.equal(finalAttempt.result.passed, false);
      assert.equal(finalAttempt.result.ruleTitle, challenge.ruleTitle);
      assert.equal(
        finalAttempt.result.ruleExplanation,
        challenge.ruleExplanation
      );
    }
  });

  await it('rejects malformed or duplicate Final Exam submissions', () => {
    const tooFew = evaluateExam(
      challenge,
      [{ specimenId: 'num-exam-1', prediction: 'accepted' }],
      1
    );
    assert.equal(tooFew.ok, false);

    const duplicates = evaluateExam(
      challenge,
      [
        { specimenId: 'num-exam-1', prediction: 'accepted' },
        { specimenId: 'num-exam-1', prediction: 'accepted' },
        { specimenId: 'num-exam-3', prediction: 'accepted' },
        { specimenId: 'num-exam-4', prediction: 'rejected' },
      ],
      1
    );
    assert.equal(duplicates.ok, false);

    const wrongPool = evaluateExam(
      challenge,
      [
        { specimenId: 'num-1', prediction: 'accepted' },
        { specimenId: 'num-exam-2', prediction: 'rejected' },
        { specimenId: 'num-exam-3', prediction: 'accepted' },
        { specimenId: 'num-exam-4', prediction: 'rejected' },
      ],
      1
    );
    assert.equal(wrongPool.ok, false);
  });

  await it('updates streaks accurately across consecutive, skipped, duplicate, and failed days', () => {
    const day1 = computeUpdatedStreak(
      { current: 0, best: 0, lastSolvedDate: null },
      '2026-12-07',
      true
    );
    assert.deepEqual(day1, {
      current: 1,
      best: 1,
      lastSolvedDate: '2026-12-07',
    });

    const sameDayRepeat = computeUpdatedStreak(day1, '2026-12-07', true);
    assert.deepEqual(sameDayRepeat, day1);

    const day2 = computeUpdatedStreak(day1, '2026-12-08', true);
    assert.deepEqual(day2, {
      current: 2,
      best: 2,
      lastSolvedDate: '2026-12-08',
    });

    const afterGap = computeUpdatedStreak(day2, '2026-12-10', true);
    assert.deepEqual(afterGap, {
      current: 1,
      best: 2,
      lastSolvedDate: '2026-12-10',
    });

    const failed = computeUpdatedStreak(afterGap, '2026-12-11', false);
    assert.deepEqual(failed, {
      current: 0,
      best: 2,
      lastSolvedDate: '2026-12-10',
    });
  });

  await it('formats community stats safely including zero-player and decimal averages', () => {
    assert.deepEqual(formatCommunityStats(0, 0, 0), {
      totalPlayers: 0,
      solvedCount: 0,
      solveRate: 0,
      avgTestsToSolve: null,
    });

    assert.deepEqual(formatCommunityStats(10, 7, 26), {
      totalPlayers: 10,
      solvedCount: 7,
      solveRate: 70,
      avgTestsToSolve: 3.7,
    });
  });

  await it('validates all 20 catalog puzzles across all 5 families for seed, specimen, and exam consistency', () => {
    const catalog = getAllCatalogChallenges();
    assert.equal(catalog.length, 20);

    const familiesSeen = new Set(catalog.map((c) => c.family));
    assert.equal(familiesSeen.size, 5);

    for (const item of catalog) {
      assert.ok(item.seeds.accepted.length >= 2, `${item.id} accepted seeds`);
      assert.ok(item.seeds.rejected.length >= 2, `${item.id} rejected seeds`);
      assert.equal(item.specimens.length, 8, `${item.id} testable count`);
      assert.equal(item.examSpecimens.length, 4, `${item.id} exam count`);

      for (const seed of item.seeds.accepted) {
        assert.equal(
          evaluateSpecimen(item, seed),
          'accepted',
          `${item.id} accepted seed ${seed.id} (${seed.label})`
        );
      }
      for (const seed of item.seeds.rejected) {
        assert.equal(
          evaluateSpecimen(item, seed),
          'rejected',
          `${item.id} rejected seed ${seed.id} (${seed.label})`
        );
      }

      const testableVerdicts = item.specimens.map((s) =>
        evaluateSpecimen(item, s)
      );
      assert.equal(
        testableVerdicts.filter((v) => v === 'accepted').length,
        4,
        `${item.id} should have 4 accepted testable specimens`
      );
      assert.equal(
        testableVerdicts.filter((v) => v === 'rejected').length,
        4,
        `${item.id} should have 4 rejected testable specimens`
      );

      const examVerdicts = item.examSpecimens.map((s) =>
        evaluateSpecimen(item, s)
      );
      assert.equal(
        examVerdicts.filter((v) => v === 'accepted').length,
        2,
        `${item.id} should have 2 accepted exam specimens`
      );
      assert.equal(
        examVerdicts.filter((v) => v === 'rejected').length,
        2,
        `${item.id} should have 2 rejected exam specimens`
      );
    }
  });

  await it('rotates daily challenges by UTC date and resolves bonus family challenges', () => {
    const day1 = getChallengeForDate(new Date('2026-12-07T00:00:00Z'));
    const day2 = getChallengeForDate(new Date('2026-12-08T00:00:00Z'));
    const day3 = getChallengeForDate(new Date('2026-12-09T00:00:00Z'));
    const day4 = getChallengeForDate(new Date('2026-12-10T00:00:00Z'));
    const day5 = getChallengeForDate(new Date('2026-12-11T00:00:00Z'));

    assert.equal(day1.family, 'numbers');
    assert.equal(day2.family, 'shapes');
    assert.equal(day3.family, 'words');
    assert.equal(day4.family, 'objects');
    assert.equal(day5.family, 'symbols');

    const bonusShapes = getBonusChallengeForFamily('shapes');
    assert.ok(bonusShapes);
    assert.equal(bonusShapes.id, 'BONUS-SHAPES');
    assert.equal(getChallengeById('BONUS-SHAPES')?.family, 'shapes');
  });
});
