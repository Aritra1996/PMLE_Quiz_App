#!/usr/bin/env python3
"""Fetch YouTube transcript and split it into chapter-based Markdown files."""

from __future__ import annotations

import html
import json
import os
import re
import subprocess
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path

VIDEO_ID = "W1o_MSfUwmA"
VIDEO_URL = f"https://www.youtube.com/watch?v={VIDEO_ID}"
OUTPUT_DIR = Path("pmle_2026_chapters")

RAW_CHAPTERS = [
    ("0:00", "Introduction"),
    ("1:28", "AI, ML, Deep Learning, and Generative AI"),
    ("6:07", "Supervised, Unsupervised, and Reinforcement Learning"),
    ("13:20", "Classical ML Models vs. Deep Learning"),
    ("19:22", "Regression Models"),
    ("22:09", "Classification Models"),
    ("30:46", "CNNs and RNNs"),
    ("35:48", "Recommendation Systems"),
    ("42:41", "Parameters and Hyperparameters"),
    ("45:00", "Bias-Variance Trade-off, Overfitting, and Underfitting"),
    ("52:26", "Supervised Fine-Tuning"),
    ("54:26", "Checkpointing"),
    ("56:19", "CPUs, GPUs, and TPUs"),
    ("1:05:33", "Machine Types for ML Workloads"),
    ("1:10:54", "Distributed Training"),
    ("1:15:50", "Train-Test Splits and Cross-Validation"),
    ("1:18:25", "Evaluation Metrics"),
    ("1:33:06", "Batch vs. Real-Time Inference"),
    ("1:35:56", "Model Optimization"),
    ("1:37:39", "ML Pipelines"),
    ("1:39:33", "Bias Reduction"),
    ("1:42:44", "Explainability"),
    ("1:50:35", "GCP's Data and AI Landscape"),
    ("1:52:07", "Cloud Storage, Filestore, and Managed Lustre"),
    ("1:57:57", "BigQuery and Cloud SQL"),
    ("2:01:02", "Firebase and Firestore"),
    ("2:03:17", "Google Cloud CLI Tools"),
    ("2:04:23", "Knowledge Catalog"),
    ("2:06:51", "App Engine and Cloud Run"),
    ("2:11:13", "Pub/Sub, Dataflow, and Managed Spark"),
    ("2:15:53", "IAM and Service Accounts"),
    ("2:17:36", "VPC and VPC Service Controls"),
    ("2:19:50", "Sensitive Data Protection"),
    ("2:22:26", "Model Armor"),
    ("2:25:24", "Cloud Run Functions"),
    ("2:26:43", "Managed Airflow"),
    ("2:27:41", "Cloud Build and Artifact Registry"),
    ("2:30:04", "Compute Engine, Deep Learning VMs, and Spot VMs"),
    ("2:36:28", "GKE and Deep Learning Containers"),
    ("2:40:05", "Natural Language API and Document AI"),
    ("2:46:04", "Vision, Video Intelligence, and Translation APIs"),
    ("2:49:05", "Speech-to-Text and Text-to-Speech"),
    ("2:51:37", "Recommendations AI"),
    ("2:52:40", "Gemini"),
    ("2:59:05", "Gemini Context Caching"),
    ("3:02:17", "Gemma"),
    ("3:03:42", "Gemini Enterprise Agent Platform Overview"),
    ("3:06:12", "Managed Datasets"),
    ("3:08:01", "Feature Store"),
    ("3:10:22", "Custom Training Jobs"),
    ("3:13:14", "Vizier"),
    ("3:15:51", "AutoML"),
    ("3:18:57", "Pre-Trained APIs vs. AutoML vs. Custom Training"),
    ("3:20:42", "Experiments, TensorBoard, and Model Registry"),
    ("3:27:36", "ML Metadata"),
    ("3:30:30", "Batch Prediction and Endpoints"),
    ("3:33:41", "Endpoint Deployment Patterns"),
    ("3:38:22", "Autoscaling"),
    ("3:42:22", "Custom Inference Routines"),
    ("3:45:01", "NVIDIA Triton Inference Server"),
    ("3:48:39", "Consumption Options for Generative Models"),
    ("3:52:29", "Agent Platform Pipelines"),
    ("4:01:30", "Model Monitoring"),
    ("4:08:38", "Auto Side-by-Side"),
    ("4:12:03", "MaaS and Model Garden"),
    ("4:16:06", "Agent Garden, Agent Runtime, and Agent Studio"),
    ("4:20:41", "RAG Options on GCP"),
    ("4:22:25", "Colab Enterprise and Workbench"),
    ("4:31:14", "BigQuery ML"),
    ("4:41:46", "BigQuery ML Feature Preprocessing"),
    ("4:49:23", "BigQuery ML Supported Models"),
    ("4:51:38", "Exporting and Registering BigQuery ML Models"),
    ("4:54:23", "Practice Questions"),
]


@dataclass
class Segment:
    start: float
    duration: float
    text: str


def parse_timestamp(ts: str) -> int:
    parts = [int(p) for p in ts.strip().split(":")]
    if len(parts) == 2:
        m, s = parts
        return m * 60 + s
    if len(parts) == 3:
        h, m, s = parts
        return h * 3600 + m * 60 + s
    raise ValueError(f"Unsupported timestamp format: {ts}")


def format_hhmmss(seconds: float) -> str:
    total = max(0, int(seconds))
    h = total // 3600
    m = (total % 3600) // 60
    s = total % 60
    return f"{h:02d}:{m:02d}:{s:02d}"


def sanitize_slug(title: str) -> str:
    cleaned = re.sub(r"['.]", "", title.lower())
    return re.sub(r"[^a-z0-9]+", "_", cleaned).strip("_")


def clean_text(raw: str) -> str:
    text = html.unescape(raw)
    text = re.sub(r"<[^>]+>", "", text)
    return " ".join(text.split())


def fetch_via_youtube_transcript_api() -> list[Segment]:
    from youtube_transcript_api import YouTubeTranscriptApi

    api = YouTubeTranscriptApi()
    if hasattr(api, "fetch"):
        fetched = api.fetch(VIDEO_ID, languages=["en", "en-US", "en-GB"])
        raw_items = list(fetched)
        segments: list[Segment] = []
        for item in raw_items:
            text = clean_text(getattr(item, "text", None) or item["text"])
            if not text:
                continue
            start = float(getattr(item, "start", None) if hasattr(item, "start") else item["start"])
            dur = float(getattr(item, "duration", 0.0) if hasattr(item, "duration") else item.get("duration", 0.0))
            segments.append(Segment(start=start, duration=dur, text=text))
        return segments

    raw_items = YouTubeTranscriptApi.get_transcript(VIDEO_ID, languages=["en", "en-US", "en-GB"])
    segments = []
    for item in raw_items:
        text = clean_text(item["text"])
        if not text:
            continue
        segments.append(Segment(start=float(item["start"]), duration=float(item.get("duration", 0.0)), text=text))
    return segments


def parse_json3_subtitles(path: Path) -> list[Segment]:
    data = json.loads(path.read_text(encoding="utf-8"))
    segments: list[Segment] = []
    for event in data.get("events", []):
        segs = event.get("segs")
        if not segs:
            continue
        raw_text = "".join(s.get("utf8", "") for s in segs)
        text = clean_text(raw_text)
        if not text:
            continue
        start_ms = float(event.get("tStartMs", 0))
        dur_ms = float(event.get("dDurationMs", 0))
        segments.append(Segment(start=start_ms / 1000.0, duration=dur_ms / 1000.0, text=text))
    return segments


def parse_vtt_subtitles(path: Path) -> list[Segment]:
    lines = path.read_text(encoding="utf-8").splitlines()
    ts_re = re.compile(
        r"(?:(\d{2}):)?(\d{2}):(\d{2})\.(\d{3})\s+-->\s+(?:(\d{2}):)?(\d{2}):(\d{2})\.(\d{3})"
    )

    def to_sec(h: str | None, m: str, s: str, ms: str) -> float:
        return (int(h or 0) * 3600) + int(m) * 60 + int(s) + int(ms) / 1000.0

    segments: list[Segment] = []
    i = 0
    last_text = ""
    while i < len(lines):
        m = ts_re.search(lines[i])
        if not m:
            i += 1
            continue
        start = to_sec(m.group(1), m.group(2), m.group(3), m.group(4))
        end = to_sec(m.group(5), m.group(6), m.group(7), m.group(8))
        i += 1
        cue_lines: list[str] = []
        while i < len(lines) and lines[i].strip():
            cue_lines.append(lines[i])
            i += 1
        text = clean_text(" ".join(cue_lines))
        if text and text != last_text:
            # Auto-generated VTT often repeats the previous line as a scrolling cue.
            if last_text and text.startswith(last_text):
                delta = text[len(last_text):].strip()
                if delta:
                    segments.append(Segment(start=start, duration=max(0.0, end - start), text=delta))
            else:
                segments.append(Segment(start=start, duration=max(0.0, end - start), text=text))
            last_text = text
    return segments


def fetch_via_ytdlp() -> list[Segment]:
    with tempfile.TemporaryDirectory() as tmpdir:
        out_tpl = str(Path(tmpdir) / "%(id)s.%(ext)s")
        cmd = [
            "yt-dlp",
            "--skip-download",
            "--write-auto-sub",
            "--write-sub",
            "--sub-lang",
            "en,en-US,en-GB",
            "--sub-format",
            "json3/vtt",
            "-o",
            out_tpl,
            VIDEO_URL,
        ]
        subprocess.run(cmd, check=True)
        tmp_path = Path(tmpdir)
        json3_files = sorted(tmp_path.glob("*.json3"))
        if json3_files:
            return parse_json3_subtitles(json3_files[0])
        vtt_files = sorted(tmp_path.glob("*.vtt"))
        if vtt_files:
            return parse_vtt_subtitles(vtt_files[0])
        raise RuntimeError("yt-dlp completed but no English subtitle files were downloaded.")


def fetch_transcript() -> tuple[list[Segment], str]:
    try:
        segs = fetch_via_youtube_transcript_api()
        if segs:
            return segs, "youtube-transcript-api"
    except Exception as exc:
        print(f"[warn] youtube-transcript-api failed ({exc}); falling back to yt-dlp...", file=sys.stderr)

    segs = fetch_via_ytdlp()
    if not segs:
        raise RuntimeError("Transcript fetch returned 0 segments.")
    return segs, "yt-dlp"


def group_into_paragraphs(segments: list[Segment], target_seconds: float = 35.0) -> list[str]:
    if not segments:
        return []
    paragraphs: list[str] = []
    para_start = segments[0].start
    buf: list[str] = []

    for seg in segments:
        if buf and (seg.start - para_start) >= target_seconds:
            paragraphs.append(f"[{format_hhmmss(para_start)}] " + " ".join(buf))
            para_start = seg.start
            buf = [seg.text]
        else:
            buf.append(seg.text)

    if buf:
        paragraphs.append(f"[{format_hhmmss(para_start)}] " + " ".join(buf))
    return paragraphs


def main() -> int:
    segments, source = fetch_transcript()
    print(f"Fetched {len(segments)} transcript segments using {source}.")

    video_end_sec = max(s.start + s.duration for s in segments)
    chapters = [
        (idx + 1, ts, parse_timestamp(ts), title)
        for idx, (ts, title) in enumerate(RAW_CHAPTERS)
    ]

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    summary_rows: list[tuple[int, str, int, bool]] = []

    for i, (chap_num, start_ts, start_sec, title) in enumerate(chapters):
        if i + 1 < len(chapters):
            end_sec = chapters[i + 1][2]
            end_ts = chapters[i + 1][1]
        else:
            end_sec = video_end_sec + 1.0
            end_ts = format_hhmmss(video_end_sec)

        chap_segments = [
            seg for seg in segments if start_sec <= seg.start < end_sec
        ]
        paragraphs = group_into_paragraphs(chap_segments, target_seconds=35.0)
        body = "\n\n".join(paragraphs) if paragraphs else "_No transcript segments found for this chapter._"

        filename = f"{chap_num:02d}_{sanitize_slug(title)}.md"
        filepath = OUTPUT_DIR / filename

        content = (
            f"# {chap_num}. {title}\n\n"
            f"**Time Range:** {start_ts} – {end_ts}  \n"
            f"**Video Link:** {VIDEO_URL}&t={start_sec}s\n\n"
            f"---\n\n"
            f"{body}\n"
        )
        filepath.write_text(content, encoding="utf-8")

        transcript_word_count = sum(len(seg.text.split()) for seg in chap_segments)
        is_empty = transcript_word_count == 0
        summary_rows.append((chap_num, filename, transcript_word_count, is_empty))

    print(f"\nTotal files created: {len(summary_rows)}")
    print(f"{'#':>3} | {'Filename':<58} | {'Words':>7} | {'Status'}")
    print("-" * 82)
    empty_files: list[str] = []
    for chap_num, filename, words, is_empty in summary_rows:
        status = "FLAG: EMPTY" if is_empty else "OK"
        if is_empty:
            empty_files.append(filename)
        print(f"{chap_num:>3} | {filename:<58} | {words:>7} | {status}")

    if empty_files:
        print(f"\nWARNING: {len(empty_files)} empty file(s) detected: {', '.join(empty_files)}")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
