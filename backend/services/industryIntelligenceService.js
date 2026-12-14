import config from '../config/env.js';
import Career from '../models/Career.js';
import JobMarketSnapshot from '../models/JobMarketSnapshot.js';
import { ApiError } from '../utils/apiError.js';

const CACHE_TTL_HOURS = 18;

const buildSearchQueriesForCareer = (career) => {
  const title = career.title;
  return [
    `${title} fresher jobs in India`,
    `Junior ${title} jobs in India`,
  ];
};

const fetchFromSerpApi = async (query, location = 'India') => {
  if (!config.serpApiKey || config.serpApiKey === 'your_new_private_serpapi_key') {
    throw new ApiError(
      503,
      'SerpAPI key is not configured on the server. Live industry job refresh is unavailable.'
    );
  }

  const params = new URLSearchParams({
    engine: 'google_jobs',
    q: query,
    location,
    gl: 'in',
    hl: 'en',
    api_key: config.serpApiKey,
  });

  let response;
  try {
    response = await fetch(`https://serpapi.com/search.json?${params.toString()}`, {
      signal: AbortSignal.timeout(15000),
    });
  } catch (err) {
    throw new ApiError(502, `Network error contacting SerpAPI: ${err.message}`);
  }

  if (response.status === 429) {
    throw new ApiError(429, 'SerpAPI quota or rate limit reached. Please try again later.');
  }

  if (!response.ok) {
    throw new ApiError(502, `SerpAPI returned status ${response.status}.`);
  }

  const data = await response.json();
  if (data.error) {
    throw new ApiError(502, `SerpAPI error: ${data.error}`);
  }

  const rawJobs = Array.isArray(data.jobs_results) ? data.jobs_results : [];
  return rawJobs.slice(0, 10).map((job) => ({
    title: job.title || 'Untitled Role',
    company: job.company_name || 'Unknown Company',
    location: job.location || location,
    description: (job.description || '').slice(0, 1800),
    requirements: job.job_highlights?.find((h) => /qualif|require/i.test(h.title || ''))?.items || [],
    skills: [],
    qualifications: [],
    experience: job.detected_extensions?.schedule_type || 'Entry-level / Fresher',
    postedAt: job.detected_extensions?.posted_at || '',
    source: job.via || 'Google Jobs',
    jobLink: job.apply_options?.[0]?.link || job.share_link || '',
    retrievedAt: new Date(),
  }));
};

const extractStructuredSkillsWithGroq = async (careerTitle, jobs) => {
  if (!jobs.length) return [];

  if (!config.groqApiKey || config.groqApiKey === 'your_groq_api_key') {
    return [];
  }

  const compactListings = jobs.slice(0, 8).map((j, idx) => ({
    ref: `${j.title} @ ${j.company}`,
    idx,
    text: `${j.title}. ${j.requirements.join(' ')} ${j.description}`.slice(0, 900),
  }));

  const systemPrompt =
    'You extract real technical skills from job descriptions. Return ONLY valid JSON with key "skills": an array of objects { "skillName": string, "frequency": number, "supportingListingsCount": number, "sourceJobReferences": string[], "experienceContext": string }. Do not treat generic words as skills. Only include concrete programming languages, frameworks, databases, tools, or CS concepts explicitly mentioned.';

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.groqApiKey}`,
      },
      body: JSON.stringify({
        model: config.groqChatModel || 'llama-3.3-70b-versatile',
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: `Role: ${careerTitle}\nListings:\n${JSON.stringify(compactListings)}`,
          },
        ],
      }),
      signal: AbortSignal.timeout(20000),
    });

    if (!res.ok) return [];
    const json = await res.json();
    const content = json.choices?.[0]?.message?.content;
    if (!content) return [];
    const parsed = JSON.parse(content);
    const list = Array.isArray(parsed.skills) ? parsed.skills : [];
    return list.slice(0, 20).map((item) => ({
      skillName: String(item.skillName || '').trim(),
      frequency: Number(item.frequency) || 1,
      supportingListingsCount: Number(item.supportingListingsCount) || 1,
      sourceJobReferences: Array.isArray(item.sourceJobReferences)
        ? item.sourceJobReferences.slice(0, 4)
        : [],
      experienceContext: String(item.experienceContext || 'Entry-level / Fresher'),
      lastUpdatedAt: new Date(),
    })).filter((s) => s.skillName);
  } catch {
    return [];
  }
};

export const getCareerMarketInsights = async (
  careerId,
  { allowRefresh = false, location = 'India', customQuery = '' } = {}
) => {
  const career = await Career.findById(careerId).lean();
  if (!career) throw new ApiError(404, 'Career not found.');

  const now = new Date();
  const latest = await JobMarketSnapshot.findOne({ careerId, location })
    .sort({ fetchedAt: -1 })
    .lean();

  if (latest && latest.expiresAt > now && !allowRefresh) {
    return {
      status: 'cached',
      message: 'Showing cached industry job market intelligence.',
      snapshot: latest,
    };
  }

  if (!allowRefresh) {
    return {
      status: latest ? 'expired' : 'missing',
      message: latest
        ? 'Cached industry job data has expired. An admin refresh is needed for updated listings.'
        : 'No industry job snapshot has been cached for this career yet.',
      snapshot: latest || null,
    };
  }

  // Enforce a 15-minute cooldown between manual SerpAPI refreshes for the same career & location
  const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000);
  if (latest && latest.fetchedAt > fifteenMinsAgo && latest.refreshStatus === 'success') {
    throw new ApiError(
      429,
      'This career and location was refreshed less than 15 minutes ago. Using cached snapshot to protect API quota.'
    );
  }

  const queries = buildSearchQueriesForCareer(career);
  const queryToRun = (customQuery || '').trim() || queries[0];
  const jobs = await fetchFromSerpApi(queryToRun, location);

  if (jobs.length === 0) {
    const emptySnap = await JobMarketSnapshot.create({
      careerId: career._id,
      searchQuery: queryToRun,
      location,
      jobs: [],
      extractedSkills: [],
      totalListings: 0,
      fetchedAt: new Date(),
      expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000),
      source: 'serpapi',
      refreshStatus: 'empty',
    });
    return {
      status: 'empty',
      message: `SerpAPI returned no listings for "${queryToRun}" in ${location}.`,
      snapshot: emptySnap,
    };
  }

  const extractedSkills = await extractStructuredSkillsWithGroq(career.title, jobs);
  const expiresAt = new Date(Date.now() + CACHE_TTL_HOURS * 60 * 60 * 1000);

  const created = await JobMarketSnapshot.create({
    careerId: career._id,
    searchQuery: queryToRun,
    location,
    jobs,
    extractedSkills,
    totalListings: jobs.length,
    fetchedAt: new Date(),
    expiresAt,
    source: 'serpapi',
    refreshStatus: 'success',
  });

  return {
    status: 'fresh',
    message: `Fetched ${jobs.length} listings for "${queryToRun}" (${location}).`,
    snapshot: created,
  };
};
