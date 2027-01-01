import React, { useMemo, useState } from 'react';
import { ChevronRight, FileSpreadsheet, Filter, Layers, Play, Shuffle } from 'lucide-react';
import {
  CATEGORIES_BY_SUBJECT,
  EXAM_SECTIONS,
  EXAM_SYLLABUS_LABEL,
  SECTION_ORDER,
  SUBJECT_LIST,
} from '../config/examConfig';
import {
  createDynamicTableInstanceId,
  DYNAMIC_TABLE_TEMPLATES,
  type DynamicTableTemplate,
} from '../data/dynamicTableTemplates';
import { JOURNAL_QUESTIONS } from '../data/journalQuestions';
import { ALL_TABLE_UNITS } from '../data/tableUnits';
import type {
  AttemptRecord,
  JournalQuestion,
  SectionType,
  SubjectType,
  TableUnit,
} from '../types';
import type { StudySessionDraft } from '../utils/db';
import { getDifficultyLabel } from '../utils/studyStats';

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

type BrowseTab = 'section' | 'tables' | 'subject';
type FormatFilter = 'all' | 'full' | 'mini' | 'journal';
type TableSizeFilter = 'all' | 'full' | 'mini';
type TableSectionFilter = 'all' | 'q2' | 'q3' | 'q4' | 'q5';

const FORMAT_LABELS: Record<FormatFilter, string> = {
  all: 'すべて',
  full: '本番大問',
  mini: '小問・ミニ表',
  journal: '仕訳',
};

const TABLE_SECTION_TABS: { key: TableSectionFilter; label: string }[] = [
  { key: 'all', label: 'すべて' },
  { key: 'q2', label: '第2問' },
  { key: 'q3', label: '第3問' },
  { key: 'q4', label: '第4問' },
  { key: 'q5', label: '第5問' },
];

export const TopicsView: React.FC<Props> = ({
  attempts,
  studyDraft,
  onResumeStudyDraft,
  onDiscardStudyDraft,
  onStartQueue,
}) => {
  const [browseTab, setBrowseTab] = useState<BrowseTab>('section');
  const [activeSection, setActiveSection] = useState<SectionType>('q2');
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('all');

  const [tableSectionFilter, setTableSectionFilter] = useState<TableSectionFilter>('all');
  const [tableSizeFilter, setTableSizeFilter] = useState<TableSizeFilter>('all');

  const [activeSubject, setActiveSubject] = useState<SubjectType>('商業簿記');
  const categories = CATEGORIES_BY_SUBJECT[activeSubject];

  // Index latest attempt and cumulative stats per questionId
  const questionStatsMap = useMemo(() => {
    const map = new Map<
      string,
      { total: number; correct: number; lastIsCorrect: boolean; lastAt: number }
    >();
    for (const a of attempts) {
      const prev = map.get(a.questionId);
      if (!prev) {
        map.set(a.questionId, {
          total: 1,
          correct: a.isCorrect ? 1 : 0,
          lastIsCorrect: a.isCorrect,
          lastAt: a.timestamp,
        });
      } else {
        prev.total += 1;
        if (a.isCorrect) prev.correct += 1;
        if (a.timestamp >= prev.lastAt) {
          prev.lastIsCorrect = a.isCorrect;
          prev.lastAt = a.timestamp;
        }
      }
    }
    return map;
  }, [attempts]);

  const statsForCategory = (category: string, ids: string[]) => {
    const idSet = new Set(ids);
    const matching = attempts.filter(
      (a) => idSet.has(a.questionId) || a.category === category
    );
    if (matching.length === 0) return null;
    const correct = matching.filter((a) => a.isCorrect).length;
    return Math.round((correct / matching.length) * 100);
  };

  const sectionMeta = useMemo(() => {
    return SECTION_ORDER.map((sec) => {
      const cfg = EXAM_SECTIONS[sec];
      const journals = JOURNAL_QUESTIONS.filter((q) => q.section === sec);
      const fullTables = ALL_TABLE_UNITS.filter((u) => u.section === sec && u.isFullSet);
      const miniTables = ALL_TABLE_UNITS.filter((u) => u.section === sec && !u.isFullSet);
      const total = journals.length + fullTables.length + miniTables.length;
      const secAttempts = attempts.filter((a) => a.section === sec);
      const rate =
        secAttempts.length > 0
          ? Math.round(
              (secAttempts.filter((a) => a.isCorrect).length / secAttempts.length) * 100
            )
          : null;
      return { sec, cfg, journals, fullTables, miniTables, total, rate };
    });
  }, [attempts]);

  const currentSectionInfo = sectionMeta.find((s) => s.sec === activeSection)!;

  // Available format filters for the currently selected section
  const availableFormats: FormatFilter[] = useMemo(() => {
    const list: FormatFilter[] = ['all'];
    if (currentSectionInfo.fullTables.length > 0) list.push('full');
    if (currentSectionInfo.miniTables.length > 0) list.push('mini');
    if (currentSectionInfo.journals.length > 0) list.push('journal');
    return list;
  }, [currentSectionInfo]);

  const effectiveFormat: FormatFilter = availableFormats.includes(formatFilter)
    ? formatFilter
    : 'all';

  // Items displayed inside the selected Q1-Q5 section
  const sectionTables = useMemo(() => {
    if (effectiveFormat === 'journal') return [] as TableUnit[];
    if (effectiveFormat === 'full') return currentSectionInfo.fullTables;
    if (effectiveFormat === 'mini') return currentSectionInfo.miniTables;
    return [...currentSectionInfo.fullTables, ...currentSectionInfo.miniTables];
  }, [currentSectionInfo, effectiveFormat]);

  const sectionJournals = useMemo(() => {
    if (effectiveFormat === 'full' || effectiveFormat === 'mini') {
      return [] as JournalQuestion[];
    }
    return currentSectionInfo.journals;
  }, [currentSectionInfo, effectiveFormat]);

  // Group section journals by category for crisp drill-down
  const sectionJournalGroups = useMemo(() => {
    const map = new Map<string, JournalQuestion[]>();
    for (const q of sectionJournals) {
      const list = map.get(q.category) ?? [];
      list.push(q);
      map.set(q.category, list);
    }
    return Array.from(map.entries()).map(([category, items]) => ({
      category,
      items,
      rate: statsForCategory(
        category,
        items.map((i) => i.id)
      ),
    }));
  }, [sectionJournals, attempts]);

  // Combined queue for "まとめて解く" on the active section + format
  const sectionCombinedQueue = useMemo<{ section: SectionType; id: string }[]>(() => {
    return [
      ...sectionTables.map((u) => ({ section: u.section, id: u.id })),
      ...sectionJournals.map((q) => ({ section: q.section, id: q.id })),
    ];
  }, [sectionTables, sectionJournals]);

  // Filtered list for the "表・計算のみ" tab
  const filteredTablesOnly = useMemo(() => {
    return ALL_TABLE_UNITS.filter((u) => {
      if (tableSectionFilter !== 'all' && u.section !== tableSectionFilter) return false;
      if (tableSizeFilter === 'full' && !u.isFullSet) return false;
      if (tableSizeFilter === 'mini' && u.isFullSet) return false;
      return true;
    }).sort((a, b) => {
      if (a.section !== b.section) return a.section.localeCompare(b.section);
      if (a.isFullSet !== b.isFullSet) return a.isFullSet ? -1 : 1;
      return a.id.localeCompare(b.id);
    });
  }, [tableSectionFilter, tableSizeFilter]);

  const sectionDynamicTables = useMemo(() => {
    if (effectiveFormat === 'full' || effectiveFormat === 'journal') {
      return [] as DynamicTableTemplate[];
    }
    return DYNAMIC_TABLE_TEMPLATES.filter((t) => t.section === activeSection);
  }, [activeSection, effectiveFormat]);

  const filteredDynamicTables = useMemo(() => {
    if (tableSizeFilter === 'full') return [] as DynamicTableTemplate[];
    return DYNAMIC_TABLE_TEMPLATES.filter(
      (t) => tableSectionFilter === 'all' || t.section === tableSectionFilter
    );
  }, [tableSectionFilter, tableSizeFilter]);

  const handleSelectSection = (sec: SectionType) => {
    setActiveSection(sec);
    setFormatFilter('all');
  };

  const renderTableRow = (u: TableUnit) => {
    const stat = questionStatsMap.get(u.id);
    const sectionCfg = EXAM_SECTIONS[u.section];
    return (
      <button
        key={u.id}
        type="button"
        onClick={() =>
          onStartQueue(`${sectionCfg.label}：${u.title}`, 'topic', [
            { section: u.section, id: u.id },
          ])
        }
        className="w-full px-4 py-3.5 text-left hover:bg-slate-50 transition-colors flex items-center justify-between gap-3 min-h-[64px]"
      >
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span
              className={`inline-flex items-center px-1.5 py-0.5 rounded font-bold ${
                u.isFullSet
                  ? 'bg-[#4C1D95] text-white'
                  : 'bg-violet-100 text-violet-900'
              }`}
            >
              {u.isFullSet ? '本番大問' : '小問'}
            </span>
            <span className="font-mono font-semibold text-slate-700">
              {sectionCfg.shortLabel} · {u.totalPoints}点 · {u.blanks.length}空欄
            </span>
            <span className="text-slate-500">
              {u.category} · {getDifficultyLabel(u.difficulty)}
            </span>
          </div>
          <p className="text-sm font-medium text-slate-900 truncate">{u.title}</p>
          <p className="text-[11px] text-slate-500 truncate">
            {u.topic}
            {' · '}
            {stat
              ? `直近${stat.lastIsCorrect ? '正解' : '不正解'}（${stat.correct}/${stat.total}回）`
              : '未演習'}
          </p>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
      </button>
    );
  };

  const renderDynamicTableRow = (tpl: DynamicTableTemplate) => {
    const sectionCfg = EXAM_SECTIONS[tpl.section];
    return (
      <button
        key={tpl.id}
        type="button"
        onClick={() =>
          onStartQueue(`${sectionCfg.label}：${tpl.title}`, 'topic', [
            { section: tpl.section, id: createDynamicTableInstanceId(tpl.id) },
          ])
        }
        className="w-full px-4 py-3.5 text-left hover:bg-slate-50 transition-colors flex items-center justify-between gap-3 min-h-[64px]"
      >
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-bold bg-teal-100 text-teal-900">
              <Shuffle className="w-3 h-3" />
              数値ランダム
            </span>
            <span className="font-mono font-semibold text-slate-700">
              {sectionCfg.shortLabel} · 10点 · 3空欄
            </span>
            <span className="text-slate-500">
              {tpl.category} · {getDifficultyLabel(tpl.difficulty)}
            </span>
          </div>
          <p className="text-sm font-medium text-slate-900 truncate">{tpl.title}</p>
          <p className="text-[11px] text-slate-500 truncate">
            {tpl.topic} · 開くたびに数値が自動生成されます
          </p>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
      </button>
    );
  };

  return (
    <div className="space-y-5 fade-in-fast">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">演習メニュー（大問別・分野別）</h1>
        <p className="text-xs text-slate-500 mt-1">
          {EXAM_SYLLABUS_LABEL}。第1問〜第5問の出題形式別や、表・計算問題のみの任意演習ができます。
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

      {/* Primary 3-mode switcher */}
      <div
        className="grid grid-cols-3 gap-1 p-1 bg-slate-200/75 rounded-xl w-full sm:w-fit"
        role="tablist"
        aria-label="演習の切り替え"
      >
        {(
          [
            { key: 'section', short: '大問別', label: '大問別（Q1〜Q5）', icon: Filter },
            {
              key: 'tables',
              short: `表・計算(${ALL_TABLE_UNITS.length})`,
              label: `表・計算のみ（${ALL_TABLE_UNITS.length}）`,
              icon: FileSpreadsheet,
            },
            { key: 'subject', short: '分野別', label: '分野別（商・工）', icon: Layers },
          ] as const
        ).map(({ key, short, label, icon: Icon }) => {
          const active = browseTab === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setBrowseTab(key)}
              className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-4 min-h-[40px] rounded-lg text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-white text-[#4C1D95] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0 hidden sm:block" />
              <span className="sm:hidden">{short}</span>
              <span className="hidden sm:inline">{label}</span>
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* TAB 1: 大問別（第1問〜第5問）                                       */}
      {/* ================================================================= */}
      {browseTab === 'section' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {sectionMeta.map(({ sec, cfg, fullTables, miniTables, journals, total, rate }) => {
              const active = activeSection === sec;
              const isInd = cfg.subject === '工業簿記';
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => handleSelectSection(sec)}
                  className={`text-left rounded-2xl border p-3 transition-all flex flex-col justify-between gap-2 min-h-[96px] ${
                    active
                      ? isInd
                        ? 'border-[#7C1D4F] bg-plum-50/75 shadow-sm ring-1 ring-[#7C1D4F]/25'
                        : 'border-[#4C1D95] bg-violet-50/80 shadow-sm ring-1 ring-[#4C1D95]/25'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-xs font-mono font-extrabold ${
                        active
                          ? isInd
                            ? 'text-[#7C1D4F]'
                            : 'text-[#4C1D95]'
                          : 'text-slate-700'
                      }`}
                    >
                      {cfg.label}
                    </span>
                    <span className="text-[10px] font-mono tabular-nums text-slate-500">
                      {cfg.maxPoints}点
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 leading-snug line-clamp-2">
                      {cfg.title}
                    </p>
                    <p className="text-[10.5px] text-slate-500 mt-1 font-mono tabular-nums">
                      全{total}問
                      {fullTables.length > 0 ? ` · 大問${fullTables.length}` : ''}
                      {miniTables.length > 0 ? ` · 小問${miniTables.length}` : ''}
                      {journals.length > 0 && fullTables.length + miniTables.length === 0
                        ? ` · 仕訳${journals.length}`
                        : ''}
                    </p>
                  </div>
                  <div className="text-[10px] font-mono tabular-nums text-slate-600">
                    {rate !== null ? `正答率 ${rate}%` : '未演習'}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {currentSectionInfo.cfg.label}：{currentSectionInfo.cfg.title}（
                  {currentSectionInfo.cfg.subject}）
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {currentSectionInfo.cfg.description}
                </p>
              </div>
              {sectionCombinedQueue.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onStartQueue(
                      `${currentSectionInfo.cfg.label}（${FORMAT_LABELS[effectiveFormat]}）`,
                      'topic',
                      sectionCombinedQueue
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-4 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold hover:bg-violet-900 whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>まとめて解く（{sectionCombinedQueue.length}問）</span>
                </button>
              )}
            </div>

            {availableFormats.length > 2 && (
              <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100">
                {availableFormats.map((fmt) => {
                  const active = effectiveFormat === fmt;
                  const count =
                    fmt === 'all'
                      ? currentSectionInfo.total
                      : fmt === 'full'
                      ? currentSectionInfo.fullTables.length
                      : fmt === 'mini'
                      ? currentSectionInfo.miniTables.length
                      : currentSectionInfo.journals.length;
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setFormatFilter(fmt)}
                      className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#7C1D4F] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {FORMAT_LABELS[fmt]}（{count}）
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Individual table/calculation list */}
          {sectionTables.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-700 px-1">
                表・計算問題（1問ずつ任意選択可：{sectionTables.length}問）
              </h3>
              <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
                {sectionTables.map(renderTableRow)}
              </div>
            </div>
          )}

          {/* Dynamic randomized calculation table templates inside matching section */}
          {sectionDynamicTables.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-700 px-1">
                数値ランダム計算（繰り返し練習：{sectionDynamicTables.length}種）
              </h3>
              <div className="rounded-2xl border border-teal-200/80 bg-white divide-y divide-slate-100">
                {sectionDynamicTables.map(renderDynamicTableRow)}
              </div>
            </div>
          )}

          {/* Journal categories inside Q1 / Q4 */}
          {sectionJournalGroups.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-700 px-1">
                仕訳カテゴリ一覧（{sectionJournals.length}問）
              </h3>
              <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
                {sectionJournalGroups.map(({ category, items, rate }) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() =>
                      onStartQueue(
                        `${currentSectionInfo.cfg.label} 仕訳：${category}`,
                        'topic',
                        items.map((q) => ({ section: q.section, id: q.id }))
                      )
                    }
                    className="w-full px-4 py-3.5 text-left hover:bg-slate-50 transition-colors flex items-center justify-between min-h-[56px]"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">{category}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        仕訳{items.length}問 ·{' '}
                        {rate !== null ? `正答率 ${rate}%` : '未演習'}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: 表・計算のみ（仕訳以外の任意演習）                             */}
      {/* ================================================================= */}
      {browseTab === 'tables' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  表・計算問題のみ（仕訳以外）
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  第2問〜第5問の表記入・精算表・原価計算・CVP分析などを自由に選んで解けます。
                </p>
              </div>
              {filteredTablesOnly.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onStartQueue(
                      `表・計算演習（${
                        tableSectionFilter === 'all'
                          ? '全大問'
                          : EXAM_SECTIONS[tableSectionFilter].label
                      }）`,
                      'topic',
                      filteredTablesOnly.map((u) => ({ section: u.section, id: u.id }))
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-4 rounded-xl bg-[#4C1D95] text-white text-xs font-semibold hover:bg-violet-900 whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>まとめて解く（{filteredTablesOnly.length}問）</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
              {TABLE_SECTION_TABS.map((tab) => {
                const active = tableSectionFilter === tab.key;
                const cnt =
                  tab.key === 'all'
                    ? ALL_TABLE_UNITS.length
                    : ALL_TABLE_UNITS.filter((u) => u.section === tab.key).length;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setTableSectionFilter(tab.key)}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#4C1D95] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}（{cnt}）
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { key: 'all', label: 'サイズ：すべて' },
                  { key: 'full', label: '本番大問（12〜20点）' },
                  { key: 'mini', label: '小問・ミニ表（短時間）' },
                ] as const
              ).map((tab) => {
                const active = tableSizeFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setTableSizeFilter(tab.key)}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#7C1D4F] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
            {filteredTablesOnly.length > 0 ? (
              filteredTablesOnly.map(renderTableRow)
            ) : (
              <div className="p-6 text-center text-xs text-slate-500">
                該当する表・計算問題がありません。
              </div>
            )}
          </div>

          {filteredDynamicTables.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-700 px-1">
                数値ランダム計算（繰り返し練習：{filteredDynamicTables.length}種）
              </h3>
              <div className="rounded-2xl border border-teal-200/80 bg-white divide-y divide-slate-100">
                {filteredDynamicTables.map(renderDynamicTableRow)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: 分野別（商業簿記・工業簿記 全32カテゴリ）                        */}
      {/* ================================================================= */}
      {browseTab === 'subject' && (
        <div className="space-y-4">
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
            <h2 className="text-sm font-semibold text-slate-800">
              {activeSubject} カテゴリ一覧（全{categories.length}分野）
            </h2>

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
                  <div
                    key={category}
                    className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 min-h-[58px]"
                  >
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() =>
                        onStartQueue(`${activeSubject}：${category}`, 'topic', queue)
                      }
                      className="flex-1 text-left flex items-center justify-between gap-2 hover:opacity-80 disabled:opacity-60 disabled:cursor-default min-w-0"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {category}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {queue.length > 0
                            ? `${queue.length}問（仕訳${jQs.length} · 表/計算${tQs.length}）`
                            : '0問（問題準備中）'}
                          {' · '}
                          {rate !== null ? `正答率 ${rate}%` : '未演習'}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 sm:hidden" />
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {jQs.length > 0 && tQs.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            onStartQueue(
                              `${category}（仕訳のみ）`,
                              'topic',
                              jQs.map((q) => ({ section: q.section, id: q.id }))
                            )
                          }
                          className="min-h-[32px] px-2.5 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                        >
                          仕訳{jQs.length}
                        </button>
                      )}
                      {tQs.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            onStartQueue(
                              `${category}（表・計算のみ）`,
                              'topic',
                              tQs.map((u) => ({ section: u.section, id: u.id }))
                            )
                          }
                          className="min-h-[32px] px-2.5 rounded-lg border border-violet-300 bg-violet-50 text-[11px] font-semibold text-[#4C1D95] hover:bg-violet-100 whitespace-nowrap"
                        >
                          表/計算{tQs.length}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                          onStartQueue(`${activeSubject}：${category}`, 'topic', queue)
                        }
                        className="hidden sm:inline-flex items-center justify-center min-h-[32px] px-2.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                        aria-label={`${category}を解く`}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
