const WEIGHTS = {
  chapterRelevance: 0.35,
  conceptCoverage: 0.25,
  explanationQuality: 0.2,
  practicalDemonstrations: 0.1,
  channelCredibility: 0.1,
};

const categorizeScore = (score) => {
  if (score >= 82) return 'Excellent Match';
  if (score >= 65) return 'Good Match';
  if (score >= 45) return 'Partially Relevant';
  return 'Not Relevant';
};

const computeDeterministicEvaluation = ({ candidate, chapterTitle, subjectName, subtopics = [] }) => {
  const haystack = `${candidate.title || ''} ${candidate.description || ''}`.toLowerCase();
  const chapterTokens = `${chapterTitle || ''} ${subjectName || ''}`
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);

  const matchedTokens = chapterTokens.filter((t) => haystack.includes(t));
  const chapterRelevance =
    chapterTokens.length > 0
      ? Math.min(96, Math.round((matchedTokens.length / chapterTokens.length) * 100))
      : 60;

  const matchedSubtopics = subtopics.filter((st) =>
    st
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .some((w) => w.length >= 4 && haystack.includes(w))
  );
  const conceptCoverage =
    subtopics.length > 0
      ? Math.min(95, Math.max(40, Math.round((matchedSubtopics.length / subtopics.length) * 100)))
      : 65;

  const hasPracticalCue = /\b(example|demo|hands-on|project|code|implementation|tutorial|explained)\b/i.test(
    haystack
  );
  const practicalDemonstrations = hasPracticalCue ? 80 : 50;

  const hasDuration = Boolean(candidate.duration);
  const explanationQuality = hasDuration ? 75 : 60;

  const knownEduChannels =
    /\b(freecodecamp|neso|gate smashers|abdul bari|traversy|net ninja|3blue1brown|statquest|stanford|mit|cs50|codewithharry|apna college|take u forward|striver|jenny|techworld|kunal kushwaha|krish naik|sentdex|fireship|corey schafer)\b/i.test(
      candidate.channelName || ''
    );
  const channelCredibility = knownEduChannels ? 92 : candidate.channelName ? 68 : 45;

  const score = Math.round(
    chapterRelevance * WEIGHTS.chapterRelevance +
      conceptCoverage * WEIGHTS.conceptCoverage +
      explanationQuality * WEIGHTS.explanationQuality +
      practicalDemonstrations * WEIGHTS.practicalDemonstrations +
      channelCredibility * WEIGHTS.channelCredibility
  );

  return {
    aiRelevanceScore: score,
    aiCategory: categorizeScore(score),
    aiEvaluationDetails: {
      chapterRelevance,
      conceptCoverage,
      explanationQuality,
      practicalDemonstrations,
      channelCredibility,
      matchedSubtopics,
      summary:
        'Evaluated from video title, description, channel, duration, and chapter metadata; full video playback was not inspected.',
      metadataLimited: true,
      evaluatedAt: new Date(),
    },
  };
};

export const evaluateVideoCandidate = async ({
  candidate,
  domainName,
  subjectName,
  chapterTitle,
  subtopics = [],
}) => {
  const fallback = computeDeterministicEvaluation({
    candidate,
    chapterTitle,
    subjectName,
    subtopics,
  });

  if (!process.env.GROQ_API_KEY) {
    return fallback;
  }

  const model = process.env.GROQ_FAST_MODEL || process.env.GROQ_CHAT_MODEL || 'openai/gpt-oss-20b';

  try {
    const prompt = `Evaluate this YouTube educational video candidate STRICTLY based on the provided metadata. Do not claim to have watched the video.

Curriculum Target:
- Domain: ${domainName || 'Computer Science'}
- Subject: ${subjectName || ''}
- Chapter: ${chapterTitle || ''}
- Subtopics: ${subtopics.join(', ') || 'General chapter coverage'}

Video Metadata:
- Title: ${candidate.title}
- Channel: ${candidate.channelName || 'Unknown'}
- Duration: ${candidate.duration || 'Unknown'}
- Type: ${candidate.resourceType}
- Description: ${(candidate.description || '').slice(0, 500)}
- Video Chapters: ${(candidate.videoChapters || []).slice(0, 8).map((c) => c.title).join(', ') || 'None provided'}

Return JSON ONLY with integers 0-100 for:
{
  "chapterRelevance": number,
  "conceptCoverage": number,
  "explanationQuality": number,
  "practicalDemonstrations": number,
  "channelCredibility": number,
  "difficulty": "beginner" | "intermediate" | "advanced",
  "matchedSubtopics": string[],
  "summary": "1 concise sentence stating what metadata indicates"
}`;

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You are a strict CS curriculum evaluator. Output valid JSON only. Base scores strictly on provided metadata.',
          },
          { role: 'user', content: prompt },
        ],
      }),
    });

    if (!res.ok) return fallback;
    const json = await res.json();
    const raw = json.choices?.[0]?.message?.content;
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);

    const clamp = (n, def) => {
      const v = Number(n);
      return Number.isFinite(v) ? Math.min(100, Math.max(0, Math.round(v))) : def;
    };

    const cr = clamp(parsed.chapterRelevance, fallback.aiEvaluationDetails.chapterRelevance);
    const cc = clamp(parsed.conceptCoverage, fallback.aiEvaluationDetails.conceptCoverage);
    const eq = clamp(parsed.explanationQuality, fallback.aiEvaluationDetails.explanationQuality);
    const pd = clamp(parsed.practicalDemonstrations, fallback.aiEvaluationDetails.practicalDemonstrations);
    const ch = clamp(parsed.channelCredibility, fallback.aiEvaluationDetails.channelCredibility);

    const score = Math.round(
      cr * WEIGHTS.chapterRelevance +
        cc * WEIGHTS.conceptCoverage +
        eq * WEIGHTS.explanationQuality +
        pd * WEIGHTS.practicalDemonstrations +
        ch * WEIGHTS.channelCredibility
    );

    const difficulty = ['beginner', 'intermediate', 'advanced'].includes(parsed.difficulty)
      ? parsed.difficulty
      : 'beginner';

    return {
      difficulty,
      aiRelevanceScore: score,
      aiCategory: categorizeScore(score),
      aiEvaluationDetails: {
        chapterRelevance: cr,
        conceptCoverage: cc,
        explanationQuality: eq,
        practicalDemonstrations: pd,
        channelCredibility: ch,
        matchedSubtopics: Array.isArray(parsed.matchedSubtopics)
          ? parsed.matchedSubtopics.slice(0, 6)
          : fallback.aiEvaluationDetails.matchedSubtopics,
        summary:
          (parsed.summary || '').trim() ||
          fallback.aiEvaluationDetails.summary,
        metadataLimited: true,
        evaluatedAt: new Date(),
      },
    };
  } catch {
    return fallback;
  }
};
