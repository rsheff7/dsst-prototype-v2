import { MlrNumber } from './mlrs';
import { ELSFGuidelineNumber } from './elsf';

export interface MlrRef {
  number: MlrNumber;
  name: string;
}

export interface LessonMeta {
  grade: string;
  unit: string;
  lesson_number: string;
  lesson_title: string;
  total_time: string;
}

export interface KeyVocabularyTerm {
  term: string;
  definition: string;
}

export interface FrictionPoint {
  description: string;
  type: 'math' | 'language' | 'language-math';
  mlr?: MlrRef;
}

export type ActivityFunction = 'Setup' | 'Crux' | 'Application' | 'Synthesis';

export interface ActivityTeacherMove {
  text: string;
  mlr?: MlrRef;
}

export interface Activity {
  id: string;
  title: string;
  function: ActivityFunction;
  duration: string;
  grouping: string;
  language_demand: 'low' | 'medium' | 'high';
  function_summary: string;
  learning_target: string;
  synthesis_prompt: string;
  is_crux: boolean;
  friction_points: FrictionPoint[];
  success_signals: string[];
  teacher_moves: ActivityTeacherMove[];
  causal_link: string | null;
  extension: string | null;
  avoid_guidance?: string;
}

export interface ProficiencyAdaptation {
  text: string;
  mlr?: MlrRef;
}

export interface AdaptationProficiencyLevels {
  emerging: ProficiencyAdaptation;
  developing: ProficiencyAdaptation;
  expanding: ProficiencyAdaptation;
}

export interface DoNotRemoveItem {
  text: string;
  mlr?: MlrRef;
}

export interface AdaptationGuardrails {
  mathematical_purpose: string;
  safe_to_change: string[];
  do_not_remove: DoNotRemoveItem[];
  rigor_check: string;
  by_proficiency: AdaptationProficiencyLevels;
}

export interface ThinkingPattern {
  label: string;
  frequency: 'most students' | 'some students' | 'watch for this';
  type: 'on-track' | 'misconception' | 'partial' | 'extension' | 'language-math';
  description: string;
  move: string;
  is_mll_specific: boolean;
  mlr?: MlrRef;
  /** Authored lessons: in the Premo layer but not in Premo Prep ("More to watch for"). */
  more?: boolean;
}

export interface SentenceFrame {
  frame: string;
  mlr?: MlrRef;
}

export interface AnticipatedThinkingActivity {
  activity_id: string;
  patterns: ThinkingPattern[];
  sentence_frames: SentenceFrame[];
  questions_to_listen_for: string[];
}

export interface AnticipatedThinking {
  orientation: string;
  activities: AnticipatedThinkingActivity[];
}

export interface TeacherMove {
  move: string;
  say: string | null;
  nonverbal: string | null;
  avoid: string;
}

export interface ProficiencyMoves {
  emerging: TeacherMove;
  developing: TeacherMove;
  expanding: TeacherMove;
}

export type ScenarioType =
  | 'common-error'
  | 'productive-insight'
  | 'on-track'
  | 'partial-understanding'
  | 'productive-struggle'
  // Authored lessons (Collab): moments about running a routine rather than a student's thinking.
  | 'routine-breakdown'
  | 'run-routine'
  | 'which-work-first';

export interface DecisionScenario {
  scenario_type: ScenarioType;
  label: string;
  interpretation: string;
  is_mll: boolean;
  flat_move: TeacherMove | null;
  proficiency_moves: ProficiencyMoves | null;
  mll_framework_note: string | null;
  mlr?: MlrRef;
  proficiency_divergence_note?: string | null;
  /** Authored lessons: in the Premo layer but not in Premo Prep ("More to watch for"). */
  more?: boolean;
  /** Authored lessons: the section of IM's notes for this activity that this scenario rests on. */
  im_section?: 'purpose' | 'launch' | 'task' | 'response' | 'misconceptions' | 'synthesis' | 'supports';
}

export interface DecisionGuideActivity {
  activity_id: string;
  scenarios: DecisionScenario[];
}

export interface DecisionGuide {
  activities: DecisionGuideActivity[];
}

export interface MlrInferenceMlrItem {
  number: MlrNumber;
  name: string;
  why_here: string;
}

export interface MlrInferenceActivity {
  activity_id: string;
  /**
   * The Lesson Outcome in prose — what students are expected to accomplish with
   * language in this activity. Named `language_work` until 2026-08-27; that term
   * is retired because it was doing three jobs at once. The other two now have
   * their own names: Language Mode (receptive / productive / interactive, on
   * LanguageDemandsForActivity) and Activity Role (Setup / Crux / Application).
   */
  lesson_outcome: string;
  mlrs: MlrInferenceMlrItem[];
}

export interface MlrInference {
  activities: MlrInferenceActivity[];
}

// ---------------- ELSF reasoning layer ----------------
// Premo's ELSF layer sharpens two specific aspects of the generated guidance:
// (1) identifying the LANGUAGE DEMANDS of each activity, and
// (2) surfacing the FUNCTIONAL LANGUAGE students need to engage the task.
// The two blocks below capture that reasoning per activity, citing which
// ELSF guidelines (1-15) informed the reasoning.

/**
 * Language Mode — how students engage with language in an activity.
 *
 * Receptive, productive and interactive are the ELSF-aligned modes. Language
 * Mode characterises the activity. It does NOT select the routine and does NOT
 * determine the Key Language Use: both of those run off the Lesson Outcome.
 */
export interface LanguageDemandsForActivity {
  // What students must read or listen to in order to engage the task
  receptive: string;
  // What students must say or write to demonstrate their thinking
  productive: string;
  // What students must discuss with peers; the back-and-forth exchange
  interactive: string;
  // The gap between students' everyday/home language and the academic register the task requires
  everyday_to_academic_bridge: string;
  // Which of the 15 ELSF guidelines were applied in this reasoning (citation, not free text)
  elsf_guidelines_applied: ELSFGuidelineNumber[];
}

export interface FunctionalLanguageForActivity {
  // The language FUNCTIONS students must use (e.g., "explain reasoning",
  // "describe a relationship", "justify a conjecture", "compare quantities")
  language_functions: string[];
  // Concrete academic English phrases or sentence forms students need to PRODUCE
  // (distinct from sentence_frames, which are fill-in scaffolds)
  example_phrases: string[];
  // Where home language (L1) or everyday English can be leveraged; null if not applicable
  l1_bridge: string | null;
  // Which ELSF guidelines informed this
  elsf_guidelines_applied: ELSFGuidelineNumber[];
}

/** What a learner at one band does with this activity's language, in the lesson's own words. */
export interface LearnerProfileBand {
  band: 'emerging' | 'developing' | 'expanding';
  discourse_does: string;
  discourse_reaching: string;
  sentence_does: string;
  sentence_reaching: string;
  word_does: string;
  word_reaching: string;
}

export interface ELSFInferenceActivity {
  activity_id: string;
  /** Optional: older lessons predate this and fall back to the lens data. */
  learner_profile?: LearnerProfileBand[];
  language_demands: LanguageDemandsForActivity;
  functional_language: FunctionalLanguageForActivity;
}

export interface ELSFInference {
  activities: ELSFInferenceActivity[];
}

export interface WristbandTile {
  observation_short: string;
  friction_type: 'math' | 'language' | 'language-math';
  mlr?: MlrRef;
  move_short: string;
  avoid_short?: string;
  is_crux_moment?: boolean;
  has_proficiency_variants?: boolean;
  glyph_observation?: string;
  glyph_move?: string;
}

export interface WristbandActivity {
  activity_id: string;
  tiles: WristbandTile[];
  synthesis_short: string;
}

export interface WristbandLegendEntry {
  mlr: MlrRef;
  one_line_cue: string;
}

export interface Wristband {
  arc_one_line: string;
  preflight: string[];
  top_signals: string[];
  top_frictions: string[];
  activities: WristbandActivity[];
  mlr_legend: WristbandLegendEntry[];
  lesson_synthesis_short: string;
}

export interface LessonSynthesis {
  prompt: string;
  builds_on: string[];
  /** Authored lessons: the prompt is IM's lesson synthesis, shown as IM wrote it. */
  from_im?: boolean;
  /** IM's table or images were left out of the prose; they're in IM's notes. */
  im_omitted?: boolean;
}

// Stamped by the analyze route so a generated lesson can be attributed after
// the fact — which model made it, under which prompt/schema version, and
// whether this copy came from the cache. Optional so existing .dsst files and
// the demo lesson still satisfy the type.
// What the outcome-first selector decided, per activity. Carried on the lesson
// so the choice is inspectable rather than inferred from the routines that came
// out the other end — and so the wristband can show the prep line.
export interface ActivitySelection {
  activity_id: string;
  activity_outcome: string;
  outcome_type: string;
  /** What the routine was chosen from, after any material override. */
  resolved_outcome_type: string;
  function: string;
  /** What the anchor reported the printed materials provide. Diagnostic. */
  affordances: Record<string, boolean | number>;
  lead: number;
  second: number | null;
  because: string;
  teacher_prep: string | null;
}

export interface LessonSelection {
  lesson_targets: string[];
  targets_published: boolean;
  standing_supports: boolean;
  activities: ActivitySelection[];
}

export interface LessonProvenance {
  pipeline_version: string;
  cache_key: string;
  provider: string;
  model: string;
  thinking: string;
  generated_at: string;
  served_from_cache: boolean;
}

/** One band's crux supports, as Premo Prep shows them (plan.crux.release.byBand). */
export interface LevelSupportBand {
  supports?: string[];
  frame?: string;
  bank?: string[];
  stretch?: string;
  nonverbal?: string;
}

/** Authored lessons only (Collab, Unit 3): the crux's by-level supports, shown by Prep's level-tier rule. */
export interface LevelSupports {
  activity_id: string;
  bands: Record<'emerging' | 'developing' | 'expanding', LevelSupportBand>;
}

/** Authored lessons only (Collab, Unit 3): what sits behind each activity's Language Support button. */
export interface ActivityLanguageNotes {
  activity_id: string;
  /** Premo Prep's language barriers for the activity (plan file, shown in Prep's step 4). */
  barriers: string[];
  /** IM's Supports for English Language Learners, word for word. */
  im: { routine: string | null; mlr?: MlrRef; text: string }[];
}

export interface LessonData {
  meta: LessonMeta;
  arc_statement: string;
  destination: string;
  key_vocabulary: KeyVocabularyTerm[];
  activities: Activity[];
  adaptation_guardrails: AdaptationGuardrails;
  anticipated_thinking: AnticipatedThinking;
  decision_guide: DecisionGuide;
  elsf_inference: ELSFInference;
  mlr_inference: MlrInference;
  lesson_synthesis: LessonSynthesis;
  wristband: Wristband;
  provenance?: LessonProvenance;
  selection?: LessonSelection;
  level_supports?: LevelSupports;
  language_notes?: ActivityLanguageNotes[];
}

export type ToolId = 'quickread' | 'pathway' | 'adapt' | 'thinking' | 'moves';
