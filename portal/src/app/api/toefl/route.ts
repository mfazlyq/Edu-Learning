import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  TOEFL_SIMULATION_QUESTIONS,
  computeToeflSectionScore,
  computeToeflTotalScore,
} from "@/lib/constants";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code")?.trim().toUpperCase();

  if (code) {
    const attempt = await prisma.toeflAttempt.findUnique({
      where: { certificateCode: code },
    });
    if (!attempt) {
      return NextResponse.json(
        { error: "Sertifikat tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({ attempt });
  }

  return NextResponse.json({
    questions: TOEFL_SIMULATION_QUESTIONS.map((q) => ({
      id: q.id,
      section: q.section,
      context: q.context,
      prompt: q.prompt,
      options: q.options,
    })),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const participantName = String(body.participantName || "").trim();
    const participantEmail = String(body.participantEmail || "")
      .trim()
      .toLowerCase();
    const enrollmentCode = body.enrollmentCode
      ? String(body.enrollmentCode).trim().toUpperCase()
      : null;
    const answers = (body.answers || {}) as Record<string, number>;

    if (!participantName || !participantEmail) {
      return NextResponse.json(
        { error: "Nama lengkap dan email peserta wajib diisi." },
        { status: 400 }
      );
    }

    const listeningQs = TOEFL_SIMULATION_QUESTIONS.filter(
      (q) => q.section === "LISTENING"
    );
    const structureQs = TOEFL_SIMULATION_QUESTIONS.filter(
      (q) => q.section === "STRUCTURE"
    );
    const readingQs = TOEFL_SIMULATION_QUESTIONS.filter(
      (q) => q.section === "READING"
    );

    const listeningCorrect = listeningQs.filter(
      (q) => answers[q.id] === q.answerIndex
    ).length;
    const structureCorrect = structureQs.filter(
      (q) => answers[q.id] === q.answerIndex
    ).length;
    const readingCorrect = readingQs.filter(
      (q) => answers[q.id] === q.answerIndex
    ).length;

    const listeningScore = computeToeflSectionScore(
      listeningCorrect,
      listeningQs.length
    );
    const structureScore = computeToeflSectionScore(
      structureCorrect,
      structureQs.length
    );
    const readingScore = computeToeflSectionScore(
      readingCorrect,
      readingQs.length
    );
    const totalScore = computeToeflTotalScore(
      listeningScore,
      structureScore,
      readingScore
    );

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const certificateCode = `TOEFL-SIM-${new Date().getFullYear()}-${randomCode}`;

    const attempt = await prisma.toeflAttempt.create({
      data: {
        certificateCode,
        participantName,
        participantEmail,
        enrollmentCode,
        listeningCorrect,
        structureCorrect,
        readingCorrect,
        listeningScore,
        structureScore,
        readingScore,
        totalScore,
      },
    });

    const review = TOEFL_SIMULATION_QUESTIONS.map((q) => ({
      id: q.id,
      section: q.section,
      prompt: q.prompt,
      selectedIndex: answers[q.id] ?? -1,
      answerIndex: q.answerIndex,
      isCorrect: answers[q.id] === q.answerIndex,
      explanation: q.explanation,
      correctOption: q.options[q.answerIndex],
    }));

    return NextResponse.json({ attempt, review }, { status: 201 });
  } catch (err) {
    console.error("Submit TOEFL error:", err);
    return NextResponse.json(
      { error: "Gagal memproses hasil simulasi TOEFL." },
      { status: 500 }
    );
  }
}
