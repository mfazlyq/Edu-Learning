#!/usr/bin/env python3
"""Konverter Moodle Course Backup (.mbz) berisi soal TOEFL ITP ke bank soal JSON + audio Portal EduCore."""

from __future__ import annotations

import html
import json
import os
import re
import sys
import tarfile
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any


TEST_SPECS = [
    {
        "id": "final-test-1",
        "key": "toefl1",
        "label": "Test 1",
        "title": "Final Test 1 — TOEFL ITP® Prediction Test",
        "description": "Paket evaluasi penuh 140 soal (Listening 50, Structure 40, Reading 50) lengkap dengan audio Listening dan sertifikat otomatis.",
        "durationMinutes": 115,
    },
    {
        "id": "final-test-2",
        "key": "toefl2",
        "label": "Test 2",
        "title": "Final Test 2 — TOEFL ITP® Prediction Test",
        "description": "Paket evaluasi paralel kedua 140 soal (Listening 50, Structure 40, Reading 50) untuk pemetaan skor dan sertifikat.",
        "durationMinutes": 115,
    },
    {
        "id": "final-test-3",
        "key": "toefl3",
        "label": "Test 3",
        "title": "Final Test 3 — TOEFL ITP® Prediction Test",
        "description": "Paket evaluasi penuh ketiga 140 soal (Listening 50, Structure 40, Reading 50) beserta audio dan bacaan terpisah.",
        "durationMinutes": 115,
    },
]


def clean_html_text(raw: str, keep_underline: bool = False) -> str:
    text = raw or ""
    if keep_underline:
        text = re.sub(r"<u>(.*?)</u>", r"[[u]]\1[[/u]]", text, flags=re.IGNORECASE | re.DOTALL)
    text = re.sub(r"<audio[\s\S]*?</audio>", " ", text, flags=re.IGNORECASE)
    text = re.sub(r"<br\s*/?>", "\n", text, flags=re.IGNORECASE)
    text = re.sub(r"</p\s*>", "\n\n", text, flags=re.IGNORECASE)
    text = re.sub(r"<[^>]+>", "", text)
    text = html.unescape(text).replace("\xa0", " ")
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r"[ \t]{2,}", " ", text)
    return text.strip()


def extract_paragraphs(article_html: str) -> list[str]:
    blocks = re.findall(r"<p[^>]*>([\s\S]*?)</p>", article_html, flags=re.IGNORECASE)
    paragraphs: list[str] = []
    for block in blocks:
        cleaned = clean_html_text(block)
        if cleaned:
            paragraphs.append(cleaned)
    if not paragraphs:
        fallback = clean_html_text(article_html)
        if fallback:
            paragraphs = [p.strip() for p in fallback.split("\n\n") if p.strip()]
    return paragraphs


def extract_multichoice_options(question_el: ET.Element) -> tuple[list[str], int]:
    answers = question_el.findall(".//plugin_qtype_multichoice_question/answers/answer")
    if not answers:
        answers = question_el.findall(".//answers/answer")
    options: list[str] = []
    correct_idx = 0
    for idx, ans in enumerate(answers):
        txt = clean_html_text(ans.findtext("answertext") or "")
        frac = float(ans.findtext("fraction") or "0")
        if frac > 0.5:
            correct_idx = idx
        options.append(txt)
    return options, correct_idx


def sort_listening_name_key(question_el: ET.Element) -> tuple[int, str]:
    name = (question_el.findtext("name") or "").strip()
    match = re.search(r"(\d+)", name)
    return (int(match.group(1)) if match else 9999, name)


def build_exam_data(mbz_path: Path, out_json: Path, audio_root: Path) -> None:
    if not mbz_path.is_file():
        raise FileNotFoundError(f"File backup Moodle (.mbz) tidak ditemukan: {mbz_path}")

    with tarfile.open(mbz_path) as tf:
        tar_names = set(tf.getnames())
        files_root = ET.fromstring(tf.extractfile("files.xml").read())
        audio_hash_map: dict[str, str] = {}
        for f_el in files_root.findall(".//file"):
            fn = f_el.findtext("filename") or ""
            ch = f_el.findtext("contenthash") or ""
            if fn.lower().endswith(".mp3") and ch:
                tar_entry = f"files/{ch[:2]}/{ch}"
                if tar_entry in tar_names:
                    audio_hash_map[fn] = tar_entry

        q_root = ET.fromstring(tf.extractfile("questions.xml").read())
        cat_map: dict[str, list[ET.Element]] = {}
        q_by_id: dict[str, ET.Element] = {}
        for cat in q_root.findall(".//question_category"):
            cname = (cat.findtext("name") or "").strip()
            questions = cat.findall("./questions/question")
            cat_map[cname] = questions
            for q in questions:
                qid = q.attrib.get("id")
                if qid:
                    q_by_id[qid] = q

        packs: list[dict[str, Any]] = []

        for spec in TEST_SPECS:
            pack_id = spec["id"]
            key = spec["key"]
            pack_audio_dir = audio_root / pack_id
            pack_audio_dir.mkdir(parents=True, exist_ok=True)
            questions_out: list[dict[str, Any]] = []

            def copy_audio(filename: str) -> str:
                tar_entry = audio_hash_map.get(filename)
                if not tar_entry:
                    raise ValueError(f"Audio {filename} tidak ditemukan di files.xml")
                dest = pack_audio_dir / filename
                if not dest.is_file():
                    raw = tf.extractfile(tar_entry).read()
                    dest.write_bytes(raw)
                return f"/media/toefl-audio/{pack_id}/{filename}"

            # 1. LISTENING (Part A: 1-30, Part B: 31-38, Part C: 39-50)
            l_specs = [
                (f"Listening_{key}_partA", "Part A — Short Conversations", True),
                (f"Listening_{key}_partB", "Part B — Longer Conversations", False),
                (f"Listening_{key}_partC", "Part C — Academic Talks", False),
            ]
            l_counter = 0
            for cat_name, part_label, individual_audio in l_specs:
                qs = [
                    q for q in cat_map.get(cat_name, [])
                    if q.findtext("qtype") == "multichoice"
                ]
                qs.sort(key=sort_listening_name_key)

                current_audio_url: str | None = None
                current_audio_group: str | None = None

                for q in qs:
                    l_counter += 1
                    raw_html = q.findtext("questiontext") or ""
                    aud_matches = re.findall(r'@@PLUGINFILE@@/([^"\'?<\s]+)', raw_html)
                    if aud_matches:
                        current_audio_url = copy_audio(aud_matches[0])
                        current_audio_group = f"{pack_id}-{aud_matches[0]}"

                    options, correct_idx = extract_multichoice_options(q)
                    q_num_text = clean_html_text(raw_html) or f"Question {l_counter}"
                    if not q_num_text.lower().startswith("question"):
                        q_num_text = f"Question {l_counter}"

                    questions_out.append({
                        "id": f"{pack_id.upper()}-L{l_counter}",
                        "number": l_counter,
                        "section": "LISTENING",
                        "partLabel": part_label,
                        "audioUrl": current_audio_url if individual_audio or current_audio_url else None,
                        "audioGroupId": None if individual_audio else current_audio_group,
                        "prompt": q_num_text,
                        "options": options,
                        "answerIndex": correct_idx,
                    })

            # 2. STRUCTURE & WRITTEN EXPRESSION (1-15 Sentence Completion, 16-40 Error Identification)
            s_1_15 = [
                q for q in cat_map.get(f"Structure_{key}_1_15", [])
                if q.findtext("qtype") == "multichoice"
            ]
            seen_stems: set[str] = set()
            dedup_1_15: list[ET.Element] = []
            for q in s_1_15:
                stem = clean_html_text(q.findtext("questiontext") or "")
                norm = re.sub(r"\s+", " ", stem).strip().lower()
                if norm not in seen_stems:
                    seen_stems.add(norm)
                    dedup_1_15.append(q)

            s_counter = 0
            for q in dedup_1_15[:15]:
                s_counter += 1
                stem = clean_html_text(q.findtext("questiontext") or "")
                stem = re.sub(r"\[\.*\]", "__________", stem)
                options, correct_idx = extract_multichoice_options(q)
                questions_out.append({
                    "id": f"{pack_id.upper()}-S{s_counter}",
                    "number": s_counter,
                    "section": "STRUCTURE",
                    "partLabel": "Structure — Sentence Completion (1–15)",
                    "prompt": stem,
                    "options": options,
                    "answerIndex": correct_idx,
                })

            s_16_40 = [
                q for q in cat_map.get(f"Structure_{key}_16_40", [])
                if q.findtext("qtype") == "multichoice"
            ]
            for q in s_16_40[:25]:
                s_counter += 1
                stem = clean_html_text(q.findtext("questiontext") or "", keep_underline=True)
                options, correct_idx = extract_multichoice_options(q)
                questions_out.append({
                    "id": f"{pack_id.upper()}-S{s_counter}",
                    "number": s_counter,
                    "section": "STRUCTURE",
                    "partLabel": "Written Expression — Identify the Error (16–40)",
                    "prompt": stem,
                    "options": options,
                    "answerIndex": correct_idx,
                })

            # 3. READING COMPREHENSION (5 passages x 10 questions = 50)
            r_cat = f"Reading_{key}_embeddedquiz(1-5)"
            r_parents = [
                q for q in cat_map.get(r_cat, [])
                if q.findtext("qtype") == "multianswer"
            ]
            r_parents.sort(key=sort_listening_name_key)

            r_counter = 0
            for p_idx, parent in enumerate(r_parents[:5], start=1):
                raw_parent = parent.findtext("questiontext") or ""
                # Pisahkan bagian bacaan (<article>...</article> atau sebelum soal {#1})
                first_marker = raw_parent.find("{#1}")
                article_match = re.search(r"<article[\s\S]*?</article>", raw_parent, flags=re.IGNORECASE)
                if article_match:
                    passage_paragraphs = extract_paragraphs(article_match.group(0))
                    tail_html = raw_parent[article_match.end():]
                else:
                    split_idx = first_marker if first_marker >= 0 else len(raw_parent)
                    passage_paragraphs = extract_paragraphs(raw_parent[:split_idx])
                    tail_html = raw_parent[split_idx:]

                # Ekstrak prompt soal di antara placeholder {#1}, {#2}, ...
                # Pola: "...prompt text... {#1} ... {#2} ..."
                seq_raw = parent.findtext(".//plugin_qtype_multianswer_question/multianswer/sequence") or ""
                seq_ids = [s.strip() for s in seq_raw.split(",") if s.strip()]

                # Split tail_html pada setiap {#k}
                segments = re.split(r"\{#\d+\}", tail_html)
                # Jika prompt #1 ada sebelum tail_html (saat tidak ada tag <article>), handle fallback
                passage_group_id = f"{pack_id}-R-P{p_idx}"

                for sub_i, child_id in enumerate(seq_ids):
                    r_counter += 1
                    child_el = q_by_id.get(child_id)
                    if child_el is None:
                        raise ValueError(f"Child reading question id={child_id} tidak ditemukan")

                    prompt_raw = segments[sub_i] if sub_i < len(segments) else ""
                    prompt_clean = clean_html_text(prompt_raw)
                    # Kadang judul/baris terakhir passage terbawa bila tanpa <article>
                    if not prompt_clean:
                        prompt_clean = f"Reading Question {r_counter}"

                    options, correct_idx = extract_multichoice_options(child_el)
                    questions_out.append({
                        "id": f"{pack_id.upper()}-R{r_counter}",
                        "number": r_counter,
                        "section": "READING",
                        "partLabel": f"Reading Passage {p_idx} of 5",
                        "passageGroupId": passage_group_id,
                        "passageTitle": f"Reading Passage {p_idx}",
                        "passageParagraphs": passage_paragraphs,
                        "prompt": prompt_clean,
                        "options": options,
                        "answerIndex": correct_idx,
                    })

            counts = {
                "LISTENING": sum(1 for item in questions_out if item["section"] == "LISTENING"),
                "STRUCTURE": sum(1 for item in questions_out if item["section"] == "STRUCTURE"),
                "READING": sum(1 for item in questions_out if item["section"] == "READING"),
            }
            if counts != {"LISTENING": 50, "STRUCTURE": 40, "READING": 50}:
                raise ValueError(f"Jumlah soal {pack_id} tidak sesuai 50/40/50: {counts}")

            packs.append({
                "id": pack_id,
                "label": spec["label"],
                "title": spec["title"],
                "description": spec["description"],
                "durationMinutes": spec["durationMinutes"],
                "sectionCounts": counts,
                "questions": questions_out,
            })

    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(json.dumps({"packs": packs}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Sukses mengekspor {len(packs)} paket ujian (masing-masing 140 soal) ke {out_json}")


def main() -> int:
    repo_root = Path(__file__).resolve().parents[2]
    default_dir = repo_root / "Quiz Final Test 1 dan 2"
    mbz_files = sorted(default_dir.glob("*.mbz")) if default_dir.is_dir() else []
    if len(sys.argv) > 1:
        mbz_path = Path(sys.argv[1]).resolve()
    elif mbz_files:
        mbz_path = mbz_files[0]
    else:
        print("[ERROR] File .mbz tidak ditemukan di folder 'Quiz Final Test 1 dan 2'.", file=sys.stderr)
        return 1

    out_json = repo_root / "portal" / "data" / "toefl-exams.json"
    audio_root = repo_root / "portal" / "public" / "media" / "toefl-audio"
    build_exam_data(mbz_path, out_json, audio_root)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
