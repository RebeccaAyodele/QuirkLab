import type {
  ChallengeSessionResponse,
  CommunityStats,
  ExamItemFeedback,
  ExamSubmissionRequest,
  ExamSubmissionResult,
  ExperimentRequest,
  ExperimentResult,
  PlayerProgress,
  PublicChallengeData,
  ShapePattern,
  Specimen,
  SpecimenFamily,
  Verdict,
} from '../../shared/exception';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isSpecimenFamily = (value: unknown): value is SpecimenFamily =>
  value === 'shapes' ||
  value === 'numbers' ||
  value === 'words' ||
  value === 'objects' ||
  value === 'symbols';

const isShapePattern = (value: unknown): value is ShapePattern =>
  value === 'solid' ||
  value === 'striped' ||
  value === 'dotted' ||
  value === 'outline';

const isVerdict = (value: unknown): value is Verdict =>
  value === 'accepted' || value === 'rejected';

const isSpecimen = (value: unknown): value is Specimen => {
  if (!isRecord(value)) return false;
  if (typeof value.id !== 'string' || typeof value.label !== 'string') {
    return false;
  }

  switch (value.family) {
    case 'shapes':
      return typeof value.sides === 'number' && isShapePattern(value.pattern);
    case 'numbers':
      return typeof value.value === 'string';
    case 'words':
      return typeof value.text === 'string';
    case 'objects':
      return typeof value.emoji === 'string';
    case 'symbols':
      return typeof value.glyph === 'string';
    default:
      return false;
  }
};

const isSpecimenArray = (value: unknown): value is Specimen[] =>
  Array.isArray(value) && value.every(isSpecimen);

const isPublicChallengeData = (value: unknown): value is PublicChallengeData => {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.number === 'number' &&
    typeof value.date === 'string' &&
    isSpecimenFamily(value.family) &&
    typeof value.briefing === 'string' &&
    typeof value.hint === 'string' &&
    isRecord(value.seeds) &&
    isSpecimenArray(value.seeds.accepted) &&
    isSpecimenArray(value.seeds.rejected) &&
    isSpecimenArray(value.specimens) &&
    isSpecimenArray(value.examSpecimens) &&
    typeof value.maxExamAttempts === 'number'
  );
};

const isCommunityStats = (value: unknown): value is CommunityStats => {
  if (!isRecord(value)) return false;
  return (
    typeof value.totalPlayers === 'number' &&
    typeof value.solvedCount === 'number' &&
    typeof value.solveRate === 'number' &&
    (value.avgTestsToSolve === null ||
      typeof value.avgTestsToSolve === 'number')
  );
};

const isExperimentResult = (value: unknown): value is ExperimentResult => {
  if (!isRecord(value)) return false;
  return (
    typeof value.challengeId === 'string' &&
    typeof value.specimenId === 'string' &&
    isVerdict(value.verdict)
  );
};

const isExamItemFeedback = (value: unknown): value is ExamItemFeedback => {
  if (!isRecord(value)) return false;
  return (
    typeof value.specimenId === 'string' &&
    isVerdict(value.prediction) &&
    isVerdict(value.actual) &&
    typeof value.correct === 'boolean'
  );
};

const isExamSubmissionResult = (
  value: unknown
): value is ExamSubmissionResult => {
  if (!isRecord(value)) return false;
  const validRuleTitle =
    value.ruleTitle === undefined || typeof value.ruleTitle === 'string';
  const validRuleExplanation =
    value.ruleExplanation === undefined ||
    typeof value.ruleExplanation === 'string';
  const validStreak =
    value.streak === undefined || typeof value.streak === 'number';
  const validBestStreak =
    value.bestStreak === undefined || typeof value.bestStreak === 'number';
  const validCommunity =
    value.community === undefined || isCommunityStats(value.community);

  return (
    typeof value.challengeId === 'string' &&
    typeof value.passed === 'boolean' &&
    typeof value.correctCount === 'number' &&
    typeof value.totalCount === 'number' &&
    Array.isArray(value.results) &&
    value.results.every(isExamItemFeedback) &&
    validRuleTitle &&
    validRuleExplanation &&
    validStreak &&
    validBestStreak &&
    validCommunity
  );
};

const isVerdictRecord = (value: unknown): value is Record<string, Verdict> => {
  if (!isRecord(value)) return false;
  return Object.values(value).every(isVerdict);
};

const isPlayerProgress = (value: unknown): value is PlayerProgress => {
  if (!isRecord(value)) return false;
  return (
    Array.isArray(value.testedSpecimenIds) &&
    value.testedSpecimenIds.every((id) => typeof id === 'string') &&
    isVerdictRecord(value.verdictsById) &&
    typeof value.completedExamAttempts === 'number' &&
    (value.finalResult === null || isExamSubmissionResult(value.finalResult)) &&
    typeof value.streak === 'number' &&
    typeof value.bestStreak === 'number'
  );
};

const isChallengeSessionResponse = (
  value: unknown
): value is ChallengeSessionResponse => {
  if (!isRecord(value)) return false;
  return (
    isPublicChallengeData(value.challenge) &&
    isPlayerProgress(value.progress) &&
    isCommunityStats(value.community)
  );
};

const extractErrorMessage = async (
  response: Response,
  fallback: string
): Promise<string> => {
  try {
    const body: unknown = await response.json();
    if (isRecord(body) && typeof body.message === 'string' && body.message) {
      return body.message;
    }
  } catch {
    // Ignore non-JSON error bodies
  }
  return `${fallback} (HTTP ${response.status})`;
};

export const fetchDailyChallenge = async (
  signal?: AbortSignal,
  bonusFamily?: SpecimenFamily
): Promise<ChallengeSessionResponse> => {
  const init: RequestInit = signal ? { signal } : {};
  const url = bonusFamily
    ? `/api/challenge?family=${encodeURIComponent(bonusFamily)}`
    : '/api/challenge';
  const response = await fetch(url, init);

  if (!response.ok) {
    throw new Error(
      await extractErrorMessage(response, 'Could not load today’s puzzle')
    );
  }

  const data: unknown = await response.json();
  if (!isChallengeSessionResponse(data)) {
    throw new Error('Received an unexpected puzzle response from the server.');
  }

  return data;
};

export const submitExperiment = async (
  request: ExperimentRequest
): Promise<ExperimentResult> => {
  const response = await fetch('/api/experiment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(
      await extractErrorMessage(response, 'Could not test that specimen')
    );
  }

  const data: unknown = await response.json();
  if (!isExperimentResult(data)) {
    throw new Error(
      'Received an unexpected experiment verdict from the server.'
    );
  }

  return data;
};

export const submitExam = async (
  request: ExamSubmissionRequest
): Promise<ExamSubmissionResult> => {
  const response = await fetch('/api/exam', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(
      await extractErrorMessage(response, 'Could not grade your Final Exam')
    );
  }

  const data: unknown = await response.json();
  if (!isExamSubmissionResult(data)) {
    throw new Error(
      'Received an unexpected Final Exam response from the server.'
    );
  }

  return data;
};
