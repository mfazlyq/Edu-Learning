import fs from "fs";
import path from "path";
import { TOEFL_SIMULATION_QUESTIONS, ToeflSectionType } from "./constants";

export interface ToeflExamQuestion {
  id: string;
  number: number;
  section: ToeflSectionType;
  partLabel?: string;
  audioUrl?: string | null;
  audioGroupId?: string | null;
  passageGroupId?: string;
  passageTitle?: string;
  passageParagraphs?: string[];
  context?: string;
  prompt: string;
  options: string[];
  answerIndex: number;
}

export interface ToeflExamPack {
  id: string;
  label: string;
  title: string;
  description: string;
  durationMinutes: number;
  sectionCounts: {
    LISTENING: number;
    STRUCTURE: number;
    READING: number;
  };
  questions: ToeflExamQuestion[];
}

export interface PublicToeflExamPackMeta {
  id: string;
  label: string;
  title: string;
  description: string;
  durationMinutes: number;
  questionCount: number;
  sectionCounts: {
    LISTENING: number;
    STRUCTURE: number;
    READING: number;
  };
}

export type PublicToeflExamQuestion = Omit<ToeflExamQuestion, "answerIndex">;

const QUICK_SIM_PACK: ToeflExamPack = {
  id: "quick-sim",
  label: "Simulasi Cepat",
  title: "Simulasi Cepat — Mini Test (15 Soal)",
  description:
    "Simulasi singkat 15 soal (5 Listening teks, 5 Structure, 5 Reading) untuk pemetaan cepat sebelum mengerjakan paket penuh.",
  durationMinutes: 20,
  sectionCounts: {
    LISTENING: TOEFL_SIMULATION_QUESTIONS.filter((q) => q.section === "LISTENING")
      .length,
    STRUCTURE: TOEFL_SIMULATION_QUESTIONS.filter((q) => q.section === "STRUCTURE")
      .length,
    READING: TOEFL_SIMULATION_QUESTIONS.filter((q) => q.section === "READING")
      .length,
  },
  questions: TOEFL_SIMULATION_QUESTIONS.map((q, idx) => ({
    id: q.id,
    number: idx + 1,
    section: q.section,
    context: q.context,
    prompt: q.prompt,
    options: q.options,
    answerIndex: q.answerIndex,
  })),
};

let cachedImportedPacks: ToeflExamPack[] | null = null;
let cachedMtimeMs = -1;

function loadImportedPacks(): ToeflExamPack[] {
  const jsonPath = path.join(process.cwd(), "data", "toefl-exams.json");
  try {
    if (!fs.existsSync(jsonPath)) {
      cachedImportedPacks = [];
      cachedMtimeMs = -1;
      return [];
    }
    const stat = fs.statSync(jsonPath);
    if (cachedImportedPacks && cachedMtimeMs === stat.mtimeMs) {
      return cachedImportedPacks;
    }
    const raw = fs.readFileSync(jsonPath, "utf-8");
    const parsed = JSON.parse(raw) as { packs?: ToeflExamPack[] };
    const packs = Array.isArray(parsed.packs) ? parsed.packs : [];
    cachedImportedPacks = packs;
    cachedMtimeMs = stat.mtimeMs;
    return packs;
  } catch {
    return [];
  }
}

export function getAllExamPacks(): ToeflExamPack[] {
  const imported = loadImportedPacks();
  return [...imported, QUICK_SIM_PACK];
}

export function listPublicExamPacks(): PublicToeflExamPackMeta[] {
  return getAllExamPacks().map((pack) => ({
    id: pack.id,
    label: pack.label,
    title: pack.title,
    description: pack.description,
    durationMinutes: pack.durationMinutes,
    questionCount: pack.questions.length,
    sectionCounts: pack.sectionCounts,
  }));
}

export function getExamPackById(packId: string | null | undefined): ToeflExamPack | null {
  const all = getAllExamPacks();
  if (!packId) {
    return all.find((p) => p.id === "quick-sim") || all[0] || null;
  }
  return all.find((p) => p.id === packId) || null;
}

export function toPublicExamQuestions(pack: ToeflExamPack): PublicToeflExamQuestion[] {
  return pack.questions.map((q) => ({
    id: q.id,
    number: q.number,
    section: q.section,
    partLabel: q.partLabel,
    audioUrl: q.audioUrl,
    audioGroupId: q.audioGroupId,
    passageGroupId: q.passageGroupId,
    passageTitle: q.passageTitle,
    passageParagraphs: q.passageParagraphs,
    context: q.context,
    prompt: q.prompt,
    options: q.options,
  }));
}
