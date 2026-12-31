import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import {
  CATEGORIES_BY_SUBJECT,
  EXAM_SYLLABUS_LABEL,
  SUBJECT_LIST,
} from '../config/examConfig';
import { JOURNAL_QUESTIONS } from '../data/journalQuestions';
import { ALL_TABLE_UNITS } from '../data/tableUnits';
import type { AttemptRecord, SectionType, SubjectType } from '../types';
import type { StudySessionDraft } from '../utils/db';

interface Props {
  attempts: AttemptRecord[];
  studyDraft?: StudySessionDraft | null;
  onResumeStudyDraft?: () => void;
  onDiscardStudyDraft?: () => void;
  onStartQueue: (
    title: string,
    mode: 'topic',
    queue: { section: SectionType; id: string }[]
  ) => void;
}

export const TopicsView: React.FC<Props> = ({
  attempts,
  studyDraft,
  onResumeStudyDraft,
  onDiscardStudyDraft,
  onStartQueue,
}) => {
  const [activeSubject, setActiveSubject] = useState<SubjectType>('商業簿記');
  const categories = CATEGORIES_BY_SUBJECT[activeSubject];

  const statsForCategory = (category: string, ids: string[]) => {
    const idSet = new Set(ids);
    const matching = attempts.filter(
      (a) => idSet.has(a.questionId) || a.category === category
    );
    if (matching.length === 0) return null;
    const correct = matching.filter((a) => a.isCorrect).length;
    return Math.round((correct / matching.length) * 100);
  };

  return (
    <div className="space-y-5 fade-in-fast">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">分野別トレーニング</h1>
        <p className="text-xs text-slate-500 mt-1">
          {EXAM_SYLLABUS_LABEL}。商業簿記・工業簿記の全カテゴリから学習できます。
        </p>
      </div>

      {studyDraft && onResumeStudyDraft && (
        <div className="rounded-xl border border-plum-200 bg-plum-50/70 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="min-w-0 text-sm text-slate-900">
            <p className="font-medium truncate">途中保存：{studyDraft.title}</p>
            <p className="text-xs text-slate-600 mt-0.5 font-mono tabular-nums">
              {studyDraft.results.length}/{studyDraft.queue.length}問 完了 ·{' '}
              {studyDraft.index + 1}問目から再開
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onDiscardStudyDraft && (
              <button
                type="button"
                onClick={onDiscardStudyDraft}
                className="min-h-[36px] px-3 rounded-lg border border-slate-300 bg-white text-slate-600 text-xs font-medium whitespace-nowrap hover:bg-slate-50"
              >
                破棄
              </button>
            )}
            <button
              type="button"
              onClick={onResumeStudyDraft}
              className="min-h-[36px] px-3.5 rounded-lg bg-[#7C1D4F] text-white text-xs font-semibold whitespace-nowrap hover:bg-plum-800"
            >
              続きから再開
            </button>
          </div>
        </div>
      )}

      {/* Subject 2-tab switcher (商業簿記 / 工業簿記) */}
      <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl w-full sm:w-auto">
        {SUBJECT_LIST.map((subject) => {
          const count =
            JOURNAL_QUESTIONS.filter((q) => q.subject === subject).length +
            ALL_TABLE_UNITS.filter((u) => u.subject === subject).length;
          return (
            <button
              key={subject}
              type="button"
              onClick={() => setActiveSubject(subject)}
              className={`flex-1 sm:flex-initial px-5 min-h-[40px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                activeSubject === subject
                  ? 'bg-white text-[#4C1D95] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {subject}（{count}問）
            </button>
          );
        })}
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">
            {activeSubject} カテゴリ一覧（全{categories.length}分野）
          </h2>
          {JOURNAL_QUESTIONS.length === 0 && ALL_TABLE_UNITS.length === 0 && (
            <span className="text-[11px] font-medium text-violet-700">
              段階2で問題を追加予定
            </span>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
          {categories.map((category) => {
            const jQs = JOURNAL_QUESTIONS.filter(
              (q) => q.subject === activeSubject && q.category === category
            );
            const tQs = ALL_TABLE_UNITS.filter(
              (u) => u.subject === activeSubject && u.category === category
            );
            const queue: { section: SectionType; id: string }[] = [
              ...jQs.map((q) => ({ section: q.section, id: q.id })),
              ...tQs.map((u) => ({ section: u.section, id: u.id })),
            ];
            const rate = statsForCategory(
              category,
              queue.map((item) => item.id)
            );
            const disabled = queue.length === 0;

            return (
              <button
                key={category}
                type="button"
                disabled={disabled}
                onClick={() =>
                  onStartQueue(`${activeSubject}：${category}`, 'topic', queue)
                }
                className="w-full px-4 py-3.5 text-left hover:bg-slate-50 disabled:hover:bg-white disabled:opacity-65 disabled:cursor-default transition-colors flex items-center justify-between min-h-[56px]"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">{category}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {queue.length > 0
                      ? `${queue.length}問（仕訳${jQs.length} · 表/計算${tQs.length}）`
                      : '0問（問題準備中）'}
                    {' · '}
                    {rate !== null ? `正答率 ${rate}%` : '未演習'}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
