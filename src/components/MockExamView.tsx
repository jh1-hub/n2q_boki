import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Clock,
  Flag,
  Pause,
  PenLine,
  Play,
  RotateCcw,
  Shuffle,
  XCircle,
} from 'lucide-react';
import {
  EXAM_DURATION_MINUTES,
  EXAM_DURATION_SEC,
  EXAM_PASSING_SCORE,
  EXAM_SECTIONS,
  EXAM_SYLLABUS_LABEL,
  EXAM_TOTAL_POINTS,
  SECTION_ORDER,
  SUBJECT_MAX_POINTS,
} from '../config/examConfig';
import { JOURNAL_QUESTIONS } from '../data/journalQuestions';
import { FIXED_MOCK_EXAMS } from '../data/mockExams';
import {
  Q2_FULL_SETS,
  Q3_FULL_SETS,
  Q4_FULL_SETS,
  Q5_FULL_SETS,
} from '../data/tableUnits';
import type {
  AppSettings,
  JournalUserAnswer,
  MockExamRecord,
  MockExamSet,
  QuestionFontSize,
  SectionType,
  TableUserAnswer,
} from '../types';
import type { MockExamDraft } from '../utils/db';
import {
  emptyJournalAnswer,
  formatNumber,
  gradeJournalQuestion,
  gradeTableUnit,
  isJournalAnswered,
} from '../utils/scoring';
import { generateRandomMockExam } from '../utils/studyEngine';
import { JournalEditor } from './JournalEditor';
import { JournalMemoPad } from './JournalMemoPad';
import { TableUnitView } from './TableUnitView';

export interface ExamFinishPayload {
  record: MockExamRecord;
  q1Answers: Record<string, JournalUserAnswer>;
  q2Answer: TableUserAnswer;
  q3Answer: TableUserAnswer;
  q4JournalAnswers: Record<string, JournalUserAnswer>;
  q4TableAnswer: TableUserAnswer;
  q5Answer: TableUserAnswer;
}

export const MockSelectView: React.FC<{
  settings: AppSettings;
  mockExams: MockExamRecord[];
  onUpdateSettings: (next: AppSettings) => void;
  hasDraft: boolean;
  onResumeDraft: () => void;
  onStartExam: (set: MockExamSet, kind: 'fixed' | 'random') => void;
}> = ({
  settings,
  mockExams,
  onUpdateSettings,
  hasDraft,
  onResumeDraft,
  onStartExam,
}) => {
  const randomExam = useMemo(() => generateRandomMockExam(mockExams), [mockExams]);

  return (
    <div className="space-y-5 fade-in-fast">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">CBT模擬試験</h1>
        <p className="text-xs text-slate-500 mt-1">
          {EXAM_SYLLABUS_LABEL} · 試験時間 {EXAM_DURATION_MINUTES}分 · {EXAM_TOTAL_POINTS}点満点 / {EXAM_PASSING_SCORE}点合格
        </p>
      </div>

      {/* Exam Structure Summary from single config */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">出題構成・配点</h2>
          <span className="text-[11px] font-mono tabular-nums font-semibold text-[#4C1D95]">
            商業簿記 {SUBJECT_MAX_POINTS.商業簿記}点 ／ 工業簿記 {SUBJECT_MAX_POINTS.工業簿記}点
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {SECTION_ORDER.map((sec) => {
            const cfg = EXAM_SECTIONS[sec];
            return (
              <div
                key={sec}
                className="rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2.5 space-y-0.5"
              >
                <div className="flex items-center justify-between gap-1 text-xs">
                  <span className="font-bold text-slate-900">{cfg.label}</span>
                  <span className="font-mono tabular-nums font-semibold text-[#7C1D4F]">
                    {cfg.maxPoints}点
                  </span>
                </div>
                <p className="text-[11px] font-medium text-slate-700">{cfg.title}</p>
                <p className="text-[10px] text-slate-500">{cfg.subject}</p>
              </div>
            );
          })}
        </div>
      </div>

      {hasDraft && (
        <div className="rounded-xl border border-violet-300 bg-violet-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-violet-950">
            <Clock className="w-4 h-4 shrink-0" />
            <span>中断中の模擬試験があります。続きから再開できます。</span>
          </div>
          <button
            type="button"
            onClick={onResumeDraft}
            className="min-h-[42px] px-4 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold hover:bg-violet-900 shrink-0"
          >
            試験を再開する
          </button>
        </div>
      )}

      {/* Exam Calculator Option */}
      <label className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer">
        <div>
          <p className="text-sm font-medium text-slate-900">模試中のアプリ内電卓を非表示にする</p>
          <p className="text-xs text-slate-500 mt-0.5">
            本番CBTと同様に手元の実物電卓で解きたい場合にオンにします。
          </p>
        </div>
        <input
          type="checkbox"
          checked={settings.hideCalcInExam}
          onChange={(e) =>
            onUpdateSettings({ ...settings, hideCalcInExam: e.target.checked })
          }
          className="h-5 w-5 rounded border-slate-300 text-violet-700 shrink-0"
        />
      </label>

      {/* Random Mock Exam Banner */}
      <div className="rounded-2xl border border-violet-200 bg-violet-50/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Shuffle className="w-4 h-4 text-[#4C1D95]" />
            <span>ランダム組立て模試（{EXAM_DURATION_MINUTES}分）</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            {randomExam
              ? '過去の受験履歴で出題回数の少ない問題を優先して、第1問〜第5問を自動で組み立てます。'
              : '段階2・段階4で第1問〜第5問の2級問題データを揃えると、ランダム組立て模試が有効になります。'}
          </p>
        </div>
        <button
          type="button"
          disabled={!randomExam}
          onClick={() => randomExam && onStartExam(randomExam, 'random')}
          className="min-h-[46px] px-5 rounded-xl bg-[#4C1D95] text-white text-sm font-semibold hover:bg-violet-900 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
        >
          {randomExam ? 'ランダム模試を開始' : '問題準備中'}
        </button>
      </div>

      {/* Fixed Sets */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-800">
          固定模擬試験セット（{FIXED_MOCK_EXAMS.length}セット）
        </h2>
        {FIXED_MOCK_EXAMS.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center space-y-1.5">
            <p className="text-sm font-medium text-slate-800">
              日商簿記2級の模試セットは現在準備中です
            </p>
            <p className="text-xs text-slate-500">
              段階4で第2問〜第5問の表問題と固定模試セットを追加予定です。
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {FIXED_MOCK_EXAMS.map((set) => (
              <button
                key={set.id}
                type="button"
                onClick={() => onStartExam(set, 'fixed')}
                className="text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-violet-500 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <p className="text-base font-semibold text-slate-900">{set.title}</p>
                  <p className="text-xs text-slate-500">
                    {set.difficultyLabel} · {EXAM_DURATION_MINUTES}分
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">{set.description}</p>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold text-[#4C1D95] pt-2 border-t border-slate-100">
                  <span>試験を開始する</span>
                  <span>{EXAM_TOTAL_POINTS}点満点 →</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const MockExamActiveView: React.FC<{
  draft: MockExamDraft;
  hideCalc: boolean;
  questionFontSize: QuestionFontSize;
  onChangeFontSize: (size: QuestionFontSize) => void;
  onSaveDraft: (next: MockExamDraft) => void;
  onFinish: (payload: ExamFinishPayload) => void;
  onFocusAmount: (label: string, setter: (v: string) => void) => void;
  onOpenCalc: () => void;
}> = ({
  draft,
  hideCalc,
  questionFontSize,
  onChangeFontSize,
  onSaveDraft,
  onFinish,
  onFocusAmount,
  onOpenCalc,
}) => {
  const [sectionTab, setSectionTab] = useState<SectionType | 'overview'>('q1');
  const [q1Idx, setQ1Idx] = useState(0);
  const [q4jIdx, setQ4jIdx] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [memoOpen, setMemoOpen] = useState(false);

  const draftRef = useRef(draft);
  draftRef.current = draft;

  const q1List = useMemo(
    () =>
      draft.q1Ids
        .map((id) => JOURNAL_QUESTIONS.find((q) => q.id === id))
        .filter((q): q is NonNullable<typeof q> => !!q),
    [draft.q1Ids]
  );
  const q4jList = useMemo(
    () =>
      (draft.q4JournalIds ?? [])
        .map((id) => JOURNAL_QUESTIONS.find((q) => q.id === id))
        .filter((q): q is NonNullable<typeof q> => !!q),
    [draft.q4JournalIds]
  );
  const q2Unit = useMemo(() => Q2_FULL_SETS.find((u) => u.id === draft.q2Id), [draft.q2Id]);
  const q3Unit = useMemo(() => Q3_FULL_SETS.find((u) => u.id === draft.q3Id), [draft.q3Id]);
  const q4Unit = useMemo(() => Q4_FULL_SETS.find((u) => u.id === draft.q4TableId), [draft.q4TableId]);
  const q5Unit = useMemo(() => Q5_FULL_SETS.find((u) => u.id === draft.q5Id), [draft.q5Id]);

  const finishExam = useCallback(
    (currentDraft: MockExamDraft) => {
      const q1Graded = q1List.map((q) => ({
        id: q.id,
        res: gradeJournalQuestion(q, currentDraft.q1Answers[q.id]),
      }));
      const q1Score = q1Graded.reduce((s, x) => s + x.res.earnedPoints, 0);
      const wrongQ1Ids = q1Graded.filter((x) => !x.res.isCorrect).map((x) => x.id);

      const q2Graded = q2Unit ? gradeTableUnit(q2Unit, currentDraft.q2Answer) : null;
      const q2Score = q2Graded?.earnedPoints ?? 0;
      const q2WrongBlankIds = q2Unit && q2Graded
        ? q2Unit.blanks.filter((b) => !q2Graded.blankResults[b.id]?.isCorrect).map((b) => b.id)
        : [];

      const q3Graded = q3Unit ? gradeTableUnit(q3Unit, currentDraft.q3Answer) : null;
      const q3Score = q3Graded?.earnedPoints ?? 0;
      const q3WrongBlankIds = q3Unit && q3Graded
        ? q3Unit.blanks.filter((b) => !q3Graded.blankResults[b.id]?.isCorrect).map((b) => b.id)
        : [];

      const q4jGraded = q4jList.map((q) => ({
        id: q.id,
        res: gradeJournalQuestion(q, currentDraft.q4JournalAnswers[q.id]),
      }));
      const q4jScore = q4jGraded.reduce((s, x) => s + x.res.earnedPoints, 0);
      const wrongQ4JournalIds = q4jGraded.filter((x) => !x.res.isCorrect).map((x) => x.id);

      const q4tGraded = q4Unit ? gradeTableUnit(q4Unit, currentDraft.q4TableAnswer) : null;
      const q4tScore = q4tGraded?.earnedPoints ?? 0;
      const q4WrongBlankIds = q4Unit && q4tGraded
        ? q4Unit.blanks.filter((b) => !q4tGraded.blankResults[b.id]?.isCorrect).map((b) => b.id)
        : [];
      const q4Score = q4jScore + q4tScore;

      const q5Graded = q5Unit ? gradeTableUnit(q5Unit, currentDraft.q5Answer) : null;
      const q5Score = q5Graded?.earnedPoints ?? 0;
      const q5WrongBlankIds = q5Unit && q5Graded
        ? q5Unit.blanks.filter((b) => !q5Graded.blankResults[b.id]?.isCorrect).map((b) => b.id)
        : [];

      const commercialScore = q1Score + q2Score + q3Score;
      const industrialScore = q4Score + q5Score;
      const totalScore = commercialScore + industrialScore;
      const durationSec = Math.max(1, EXAM_DURATION_SEC - currentDraft.remainingSec);

      const record: MockExamRecord = {
        id: `exam-${Date.now()}`,
        setId: currentDraft.setId,
        title: currentDraft.title,
        kind: currentDraft.kind,
        q1Score,
        q2Score,
        q3Score,
        q4Score,
        q5Score,
        commercialScore,
        industrialScore,
        totalScore,
        passed: totalScore >= EXAM_PASSING_SCORE,
        durationSec,
        completedAt: Date.now(),
        q1Ids: currentDraft.q1Ids,
        q2Id: currentDraft.q2Id,
        q3Id: currentDraft.q3Id,
        q4JournalIds: currentDraft.q4JournalIds ?? [],
        q4TableId: currentDraft.q4TableId,
        q5Id: currentDraft.q5Id,
        sectionTimeSec: currentDraft.sectionTimeSec,
        wrongQ1Ids,
        wrongQ4JournalIds,
        q2WrongBlankIds,
        q3WrongBlankIds,
        q4WrongBlankIds,
        q5WrongBlankIds,
      };

      onFinish({
        record,
        q1Answers: currentDraft.q1Answers,
        q2Answer: currentDraft.q2Answer,
        q3Answer: currentDraft.q3Answer,
        q4JournalAnswers: currentDraft.q4JournalAnswers,
        q4TableAnswer: currentDraft.q4TableAnswer,
        q5Answer: currentDraft.q5Answer,
      });
    },
    [onFinish, q1List, q2Unit, q3Unit, q4jList, q4Unit, q5Unit]
  );

  // Wall-clock timer
  useEffect(() => {
    if (draft.paused) return;
    const id = window.setInterval(() => {
      const curr = draftRef.current;
      const nextRem = Math.max(0, curr.remainingSec - 1);
      const secKey = sectionTab === 'overview' ? null : sectionTab;
      const nextSecTime = secKey
        ? {
            ...curr.sectionTimeSec,
            [secKey]: (curr.sectionTimeSec?.[secKey] ?? 0) + 1,
          }
        : curr.sectionTimeSec;
      const next = { ...curr, remainingSec: nextRem, sectionTimeSec: nextSecTime };
      if (nextRem <= 0) {
        finishExam(next);
      } else {
        onSaveDraft(next);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [draft.paused, finishExam, onSaveDraft, sectionTab]);

  const mins = Math.floor(draft.remainingSec / 60);
  const secs = draft.remainingSec % 60;
  const isLowTime = draft.remainingSec <= 300;
  const currentQ1 = q1List[q1Idx];
  const currentQ4j = q4jList[q4jIdx];

  const countFlaggedInSection = (sec: SectionType): number => {
    if (sec === 'q1') return q1List.filter((q) => draft.flagged[q.id]).length;
    if (sec === 'q2') return q2Unit && draft.flagged[q2Unit.id] ? 1 : 0;
    if (sec === 'q3') return q3Unit && draft.flagged[q3Unit.id] ? 1 : 0;
    if (sec === 'q4') {
      const jc = q4jList.filter((q) => draft.flagged[q.id]).length;
      const tc = q4Unit && draft.flagged[q4Unit.id] ? 1 : 0;
      return jc + tc;
    }
    if (sec === 'q5') return q5Unit && draft.flagged[q5Unit.id] ? 1 : 0;
    return 0;
  };
  const totalFlagged = SECTION_ORDER.reduce((s, sec) => s + countFlaggedInSection(sec), 0);

  const toggleFlag = (id: string) => {
    onSaveDraft({
      ...draft,
      flagged: {
        ...draft.flagged,
        [id]: !draft.flagged[id],
      },
    });
  };

  const renderFlagButton = (id: string, label = '見直しフラグ') => {
    const active = Boolean(draft.flagged[id]);
    return (
      <button
        type="button"
        onClick={() => toggleFlag(id)}
        className={`p-1.5 rounded border shrink-0 transition-colors ${
          active
            ? 'border-amber-400 bg-amber-50 text-amber-700'
            : 'border-slate-200 text-slate-400 hover:text-slate-700'
        }`}
        aria-label={label}
        aria-pressed={active}
        title={active ? '見直しフラグを外す' : '見直しフラグを付ける'}
      >
        <Flag className="w-4 h-4" />
      </button>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-30 bg-[#4C1D95] text-white px-3 sm:px-6 h-14 flex items-center justify-between gap-3 border-b border-violet-950">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-display font-bold text-sm tracking-tight whitespace-nowrap">
            BOKI 2 模試
          </span>
          <span className="hidden md:inline text-xs text-violet-200 truncate">
            {draft.title}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className={`px-2.5 py-1 rounded font-mono tabular-nums text-xs sm:text-sm font-bold inline-flex items-center gap-1 ${
              isLowTime ? 'bg-rose-600 text-white' : 'bg-violet-900/70 text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSaveDraft({ ...draft, paused: !draft.paused })}
            className="min-h-[36px] px-2 rounded bg-violet-800 hover:bg-violet-700 text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
          >
            {draft.paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{draft.paused ? '再開' : '一時停止'}</span>
          </button>

          {!hideCalc && (
            <button
              type="button"
              onClick={onOpenCalc}
              className="min-h-[36px] px-2.5 rounded bg-violet-800 hover:bg-violet-700 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">電卓</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setConfirmSubmit(true)}
            className="min-h-[36px] px-3 rounded bg-white text-[#4C1D95] hover:bg-violet-50 text-xs font-bold whitespace-nowrap"
          >
            提出
          </button>
        </div>
      </header>

      {/* Section tabs Q1 - Q5 */}
      <nav className="bg-white border-b border-slate-200 px-2 sm:px-6 overflow-x-auto">
        <div className="max-w-5xl mx-auto flex items-center gap-1">
          {SECTION_ORDER.map((sec) => {
            const cfg = EXAM_SECTIONS[sec];
            const active = sectionTab === sec;
            const flagCnt = countFlaggedInSection(sec);
            return (
              <button
                key={sec}
                type="button"
                onClick={() => setSectionTab(sec)}
                className={`px-3 sm:px-4 h-11 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors inline-flex items-center gap-1 ${
                  active
                    ? 'border-[#4C1D95] text-[#4C1D95] bg-violet-50/40'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>
                  {cfg.label} ({cfg.maxPoints})
                </span>
                {flagCnt > 0 && (
                  <Flag
                    className="w-3 h-3 text-amber-500 shrink-0"
                    aria-label={`要見直し ${flagCnt}件`}
                  />
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setSectionTab('overview')}
            className={`px-3 sm:px-4 h-11 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ml-auto inline-flex items-center gap-1 ${
              sectionTab === 'overview'
                ? 'border-[#4C1D95] text-[#4C1D95] bg-violet-50/40'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>見直し一覧</span>
            {totalFlagged > 0 && (
              <span className="font-mono text-[10px] font-bold text-amber-700">
                ({totalFlagged})
              </span>
            )}
          </button>
        </div>
      </nav>

      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 space-y-4">
        {/* Exam toolbar: scratchpad toggle + font size selector */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setMemoOpen((v) => !v)}
            aria-expanded={memoOpen}
            className={`min-h-[30px] px-2.5 rounded border text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
              memoOpen
                ? 'bg-violet-50 border-violet-300 text-[#4C1D95]'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <PenLine className="w-3.5 h-3.5" />
            <span>{memoOpen ? '計算メモを閉じる' : '計算メモを開く'}</span>
          </button>
          <div className="flex items-center gap-1">
            {(['sm', 'md', 'lg'] as QuestionFontSize[]).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onChangeFontSize(sz)}
                className={`min-h-[30px] px-2 rounded text-[11px] font-semibold ${
                  questionFontSize === sz
                    ? 'bg-[#4C1D95] text-white'
                    : 'bg-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                {sz === 'sm' ? '小' : sz === 'md' ? '中' : '大'}
              </button>
            ))}
          </div>
        </div>

        {/* Persistent exam scratchpad (keeps text/strokes across Q1–Q5 during the exam) */}
        <div className={memoOpen ? 'block' : 'hidden'}>
          <JournalMemoPad key={`exam-memo-${draft.setId}`} examMode />
        </div>

        {sectionTab === 'q1' && currentQ1 && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {q1List.map((q, idx) => {
                const answered = isJournalAnswered(draft.q1Answers[q.id]);
                const flagged = Boolean(draft.flagged[q.id]);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setQ1Idx(idx)}
                    className={`min-w-[38px] h-9 rounded border text-xs font-mono font-semibold inline-flex items-center justify-center gap-0.5 ${
                      idx === q1Idx
                        ? 'bg-[#4C1D95] text-white border-[#4C1D95]'
                        : answered
                        ? 'bg-violet-50 text-violet-900 border-violet-300'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    {idx + 1}
                    {flagged && <Flag className="w-2.5 h-2.5 text-amber-500" />}
                  </button>
                );
              })}
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium text-slate-900 leading-relaxed">
                  {currentQ1.prompt}
                </p>
                {renderFlagButton(currentQ1.id, '第1問 見直しフラグ')}
              </div>
              <JournalEditor
                question={currentQ1}
                answer={draft.q1Answers[currentQ1.id] ?? emptyJournalAnswer(currentQ1)}
                onChange={(ans) =>
                  onSaveDraft({
                    ...draft,
                    q1Answers: { ...draft.q1Answers, [currentQ1.id]: ans },
                  })
                }
                mode="exam"
                fontSize={questionFontSize}
                onFocusAmount={onFocusAmount}
              />
            </div>
          </div>
        )}

        {sectionTab === 'q2' && q2Unit && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex items-start justify-between gap-2">
              <div className="space-y-1.5 min-w-0">
                <h2 className="text-base font-bold text-slate-900">{q2Unit.title}</h2>
                <p className="text-sm font-medium text-slate-800 leading-relaxed">{q2Unit.prompt}</p>
              </div>
              {renderFlagButton(q2Unit.id, '第2問 見直しフラグ')}
            </div>
            <TableUnitView
              unit={q2Unit}
              answer={draft.q2Answer}
              onChange={(ans) => onSaveDraft({ ...draft, q2Answer: ans })}
              mode="exam"
              fontSize={questionFontSize}
              onFocusAmount={onFocusAmount}
            />
          </div>
        )}

        {sectionTab === 'q3' && q3Unit && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex items-start justify-between gap-2">
              <div className="space-y-1.5 min-w-0">
                <h2 className="text-base font-bold text-slate-900">{q3Unit.title}</h2>
                <p className="text-sm font-medium text-slate-800 leading-relaxed">{q3Unit.prompt}</p>
              </div>
              {renderFlagButton(q3Unit.id, '第3問 見直しフラグ')}
            </div>
            <TableUnitView
              unit={q3Unit}
              answer={draft.q3Answer}
              onChange={(ans) => onSaveDraft({ ...draft, q3Answer: ans })}
              mode="exam"
              fontSize={questionFontSize}
              onFocusAmount={onFocusAmount}
            />
          </div>
        )}

        {sectionTab === 'q4' && (
          <div className="space-y-5">
            {currentQ4j && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5 items-center">
                  <span className="text-xs font-bold text-slate-700 mr-1">工業仕訳：</span>
                  {q4jList.map((q, idx) => {
                    const flagged = Boolean(draft.flagged[q.id]);
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setQ4jIdx(idx)}
                        className={`min-w-[36px] h-8 rounded border text-xs font-mono font-semibold inline-flex items-center justify-center gap-0.5 ${
                          idx === q4jIdx
                            ? 'bg-[#4C1D95] text-white border-[#4C1D95]'
                            : isJournalAnswered(draft.q4JournalAnswers[q.id])
                            ? 'bg-violet-50 text-violet-900 border-violet-300'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        {idx + 1}
                        {flagged && <Flag className="w-2.5 h-2.5 text-amber-500" />}
                      </button>
                    );
                  })}
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-slate-900 leading-relaxed">
                      {currentQ4j.prompt}
                    </p>
                    {renderFlagButton(currentQ4j.id, '第4問 仕訳 見直しフラグ')}
                  </div>
                  <JournalEditor
                    question={currentQ4j}
                    answer={draft.q4JournalAnswers[currentQ4j.id] ?? emptyJournalAnswer(currentQ4j)}
                    onChange={(ans) =>
                      onSaveDraft({
                        ...draft,
                        q4JournalAnswers: {
                          ...draft.q4JournalAnswers,
                          [currentQ4j.id]: ans,
                        },
                      })
                    }
                    mode="exam"
                    fontSize={questionFontSize}
                    onFocusAmount={onFocusAmount}
                  />
                </div>
              </div>
            )}
            {q4Unit && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex items-start justify-between gap-2">
                  <div className="space-y-1.5 min-w-0">
                    <h2 className="text-base font-bold text-slate-900">{q4Unit.title}</h2>
                    <p className="text-sm font-medium text-slate-800 leading-relaxed">{q4Unit.prompt}</p>
                  </div>
                  {renderFlagButton(q4Unit.id, '第4問 表 見直しフラグ')}
                </div>
                <TableUnitView
                  unit={q4Unit}
                  answer={draft.q4TableAnswer}
                  onChange={(ans) => onSaveDraft({ ...draft, q4TableAnswer: ans })}
                  mode="exam"
                  fontSize={questionFontSize}
                  onFocusAmount={onFocusAmount}
                />
              </div>
            )}
          </div>
        )}

        {sectionTab === 'q5' && q5Unit && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex items-start justify-between gap-2">
              <div className="space-y-1.5 min-w-0">
                <h2 className="text-base font-bold text-slate-900">{q5Unit.title}</h2>
                <p className="text-sm font-medium text-slate-800 leading-relaxed">{q5Unit.prompt}</p>
              </div>
              {renderFlagButton(q5Unit.id, '第5問 見直しフラグ')}
            </div>
            <TableUnitView
              unit={q5Unit}
              answer={draft.q5Answer}
              onChange={(ans) => onSaveDraft({ ...draft, q5Answer: ans })}
              mode="exam"
              fontSize={questionFontSize}
              onFocusAmount={onFocusAmount}
            />
          </div>
        )}

        {sectionTab === 'overview' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">解答状況の確認</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {SECTION_ORDER.map((sec) => {
                const cfg = EXAM_SECTIONS[sec];
                let statusText = '移動 →';
                if (sec === 'q1') {
                  const done = q1List.filter((q) => isJournalAnswered(draft.q1Answers[q.id])).length;
                  statusText = `${done}/${q1List.length} 入力済`;
                } else if (sec === 'q2' && q2Unit) {
                  const done = q2Unit.blanks.filter((b) => (draft.q2Answer.blanks[b.id] ?? '').trim() !== '').length;
                  statusText = `${done}/${q2Unit.blanks.length} 空欄`;
                } else if (sec === 'q3' && q3Unit) {
                  const done = q3Unit.blanks.filter((b) => (draft.q3Answer.blanks[b.id] ?? '').trim() !== '').length;
                  statusText = `${done}/${q3Unit.blanks.length} 空欄`;
                } else if (sec === 'q4') {
                  const jDone = q4jList.filter((q) => isJournalAnswered(draft.q4JournalAnswers[q.id])).length;
                  const tDone = q4Unit
                    ? q4Unit.blanks.filter((b) => (draft.q4TableAnswer.blanks[b.id] ?? '').trim() !== '').length
                    : 0;
                  const tAll = q4Unit?.blanks.length ?? 0;
                  statusText = `仕訳${jDone}/${q4jList.length}・表${tDone}/${tAll}`;
                } else if (sec === 'q5' && q5Unit) {
                  const done = q5Unit.blanks.filter((b) => (draft.q5Answer.blanks[b.id] ?? '').trim() !== '').length;
                  statusText = `${done}/${q5Unit.blanks.length} 空欄`;
                }
                const flagCnt = countFlaggedInSection(sec);
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setSectionTab(sec)}
                    className="rounded-xl border border-slate-200 p-3 text-left hover:border-violet-400 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                        <span>
                          {cfg.label} {cfg.title}
                        </span>
                        {flagCnt > 0 && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-700">
                            <Flag className="w-3 h-3" />
                            <span>{flagCnt}</span>
                          </span>
                        )}
                      </p>
                      <p className="text-slate-500 mt-0.5">
                        {cfg.subject} · {cfg.maxPoints}点
                      </p>
                    </div>
                    <span className="font-mono tabular-nums text-violet-700 font-semibold whitespace-nowrap shrink-0">
                      {statusText}
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setConfirmSubmit(true)}
              className="w-full min-h-[46px] rounded-xl bg-[#4C1D95] text-white text-sm font-bold hover:bg-violet-900"
            >
              試験を終了して採点する
            </button>
          </div>
        )}
      </main>

      {confirmSubmit && (
        <div className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 space-y-4 shadow-xl">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-bold text-slate-900">提出しますか？</h3>
                <p className="text-xs text-slate-600 mt-1">
                  提出すると解答が採点され、結果画面へ移動します。
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmSubmit(false)}
                className="min-h-[42px] rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                戻る
              </button>
              <button
                type="button"
                onClick={() => finishExam(draft)}
                className="min-h-[42px] rounded-xl bg-[#4C1D95] text-white text-xs font-bold hover:bg-violet-900"
              >
                採点する
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const MockResultView: React.FC<{
  payload: ExamFinishPayload;
  onBackHome: () => void;
  onViewHistory: () => void;
  onRetryWrong: (queue: { section: SectionType; id: string }[], title?: string) => void;
}> = ({ payload, onBackHome, onViewHistory, onRetryWrong }) => {
  const { record } = payload;
  const retryQueue: { section: SectionType; id: string }[] = [
    ...(record.wrongQ1Ids ?? []).map((id) => ({ section: 'q1' as const, id })),
    ...(record.q2Score < EXAM_SECTIONS.q2.maxPoints ? [{ section: 'q2' as const, id: record.q2Id }] : []),
    ...(record.q3Score < EXAM_SECTIONS.q3.maxPoints ? [{ section: 'q3' as const, id: record.q3Id }] : []),
    ...(record.wrongQ4JournalIds ?? []).map((id) => ({ section: 'q4' as const, id })),
    ...((record.q4WrongBlankIds?.length ?? 0) > 0 ? [{ section: 'q4' as const, id: record.q4TableId }] : []),
    ...((record.q5WrongBlankIds?.length ?? 0) > 0 ? [{ section: 'q5' as const, id: record.q5Id }] : []),
  ];

  const sectionScores: Record<SectionType, number> = {
    q1: record.q1Score,
    q2: record.q2Score,
    q3: record.q3Score,
    q4: record.q4Score,
    q5: record.q5Score,
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 fade-in-fast pb-8">
      <div
        className={`rounded-3xl border p-6 text-center space-y-2 ${
          record.passed
            ? 'border-emerald-300 bg-emerald-50/70'
            : 'border-rose-200 bg-rose-50/60'
        }`}
      >
        <div className="inline-flex items-center gap-1.5 text-sm font-bold">
          {record.passed ? (
            <>
              <CheckCircle2 className="w-5 h-5 text-emerald-700" />
              <span className="text-emerald-800">合格ライン達成</span>
            </>
          ) : (
            <>
              <XCircle className="w-5 h-5 text-rose-700" />
              <span className="text-rose-800">あと {EXAM_PASSING_SCORE - record.totalScore}点</span>
            </>
          )}
        </div>
        <p className="font-mono tabular-nums text-4xl font-extrabold text-slate-900">
          {record.totalScore}
          <span className="text-lg font-semibold text-slate-500 ml-1">/ {EXAM_TOTAL_POINTS}</span>
        </p>
        <p className="text-xs text-slate-600">{record.title}</p>
      </div>

      {/* Commercial vs Industrial breakdown */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center space-y-1">
          <p className="text-xs font-semibold text-slate-600">商業簿記（Q1〜Q3）</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#4C1D95]">
            {record.commercialScore}
            <span className="text-xs text-slate-500 ml-1">/ {SUBJECT_MAX_POINTS.商業簿記}</span>
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center space-y-1">
          <p className="text-xs font-semibold text-slate-600">工業簿記（Q4〜Q5）</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#7C1D4F]">
            {record.industrialScore}
            <span className="text-xs text-slate-500 ml-1">/ {SUBJECT_MAX_POINTS.工業簿記}</span>
          </p>
        </div>
      </div>

      {/* Per-section breakdown */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <h2 className="text-sm font-bold text-slate-900">大問別の得点</h2>
        <div className="space-y-2.5">
          {SECTION_ORDER.map((sec) => {
            const cfg = EXAM_SECTIONS[sec];
            const score = sectionScores[sec];
            const pct = cfg.maxPoints > 0 ? Math.round((score / cfg.maxPoints) * 100) : 0;
            return (
              <div key={sec} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800">
                    {cfg.label} {cfg.title}（{cfg.subject}）
                  </span>
                  <span className="font-mono tabular-nums font-bold text-slate-900">
                    {formatNumber(score)} / {cfg.maxPoints}点（{pct}%）
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      pct >= 70 ? 'bg-emerald-600' : 'bg-[#4C1D95]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        {retryQueue.length > 0 && (
          <button
            type="button"
            onClick={() => onRetryWrong(retryQueue, '模試の間違い解き直し')}
            className="flex-1 min-h-[46px] rounded-xl bg-[#7C1D4F] text-white text-sm font-semibold hover:bg-plum-800 inline-flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>間違えた問題を解き直す（{retryQueue.length}）</span>
          </button>
        )}
        <button
          type="button"
          onClick={onViewHistory}
          className="flex-1 min-h-[46px] rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50"
        >
          履歴を見る
        </button>
        <button
          type="button"
          onClick={onBackHome}
          className="flex-1 min-h-[46px] rounded-xl bg-[#4C1D95] text-white text-sm font-semibold hover:bg-violet-900"
        >
          ホームへ戻る
        </button>
      </div>
    </div>
  );
};
