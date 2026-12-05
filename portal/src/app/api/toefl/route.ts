import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashLookupToken } from "@/lib/auth";
import { toPublicToeflVerificationDto } from "@/lib/dto";
import {
  TOEFL_SIMULATION_QUESTIONS,
  computeToeflSectionScore,
  computeToeflTotalScore,
} from "@/lib/constants";
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import { cleanText, isValidEmail, parseJsonObject } from "@/lib/validation";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code")?.trim().toUpperCase();

  if (code) {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`toefl-lookup:${ip}`, 30, 15 * 60 * 1000);
    if (!limit.allowed) {
      return rateLimitExceededResponse(limit.retryAfterSeconds);
    }

    const attempt = await prisma.toeflAttempt.findUnique({
      where: { certificateCode: code },
    });
    if (!attempt) {
      return NextResponse.json(
        { error: "Sertifikat simulasi tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({
      attempt: toPublicToeflVerificationDto(attempt),
    });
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
    const ip = getClientIp(req);
    const limit = checkRateLimit(`toefl-submit:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return rateLimitExceededResponse(limit.retryAfterSeconds);
    }

    const bodyRes = await parseJsonObject(req, 16_384);
    if (!bodyRes.ok) {
      return NextResponse.json(
        { error: bodyRes.error },
        { status: bodyRes.status }
      );
    }
    const body = bodyRes.data;

    const participantName = cleanText(body.participantName, 120);
    const participantEmailRaw = cleanText(body.participantEmail, 160);
    const enrollmentCode =
      typeof body.enrollmentCode === "string" && body.enrollmentCode.trim()
        ? cleanText(body.enrollmentCode.toUpperCase(), 40)
        : null;

    if (
      !participantName ||
      !participantEmailRaw ||
      !isValidEmail(participantEmailRaw.toLowerCase())
    ) {
      return NextResponse.json(
        { error: "Nama lengkap dan email valid peserta wajib diisi." },
        { status: 400 }
      );
    }
    const participantEmail = participantEmailRaw.toLowerCase();

    const rawAnswers = body.answers;
    if (
      !rawAnswers ||
      typeof rawAnswers !== "object" ||
      Array.isArray(rawAnswers)
    ) {
      return NextResponse.json(
        { error: "Format jawaban tidak valid." },
        { status: 400 }
      );
    }
    const answers = rawAnswers as Record<string, unknown>;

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

    const randomHex = crypto.randomBytes(4).toString("hex").toUpperCase();
    const certificateCode = `TOEFL-SIM-${new Date().getFullYear()}-${randomHex}`;
    const verificationHash = hashLookupToken(crypto.randomBytes(24).toString("hex"));

    const attempt = await prisma.toeflAttempt.create({
      data: {
        certificateCode,
        verificationHash,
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
      selectedIndex:
        typeof answers[q.id] === "number" ? (answers[q.id] as number) : -1,
      answerIndex: q.answerIndex,
      isCorrect: answers[q.id] === q.answerIndex,
      explanation: q.explanation,
      correctOption: q.options[q.answerIndex],
    }));

    return NextResponse.json(
      {
        attempt: {
          ...toPublicToeflVerificationDto(attempt),
          participantName: attempt.participantName,
          listeningCorrect: attempt.listeningCorrect,
          structureCorrect: attempt.structureCorrect,
          readingCorrect: attempt.readingCorrect,
        },
        review,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error(
      "Submit TOEFL error:",
      err instanceof Error ? err.message : "unknown"
    );
    return NextResponse.json(
      { error: "Gagal memproses hasil simulasi TOEFL." },
      { status: 500 }
    );
  }
}
