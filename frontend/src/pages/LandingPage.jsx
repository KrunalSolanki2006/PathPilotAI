import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Lenis from 'lenis';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  AlertTriangle,
  Layers,
  Target,
  Cpu,
  Code2,
  Globe,
  BrainCircuit,
  ShieldCheck,
  Cloud,
  Network,
  Smartphone,
  Calculator,
  Mic,
  Volume2,
  Video,
  Clock,
  Bot,
  User,
  Briefcase,
  TrendingUp,
  CheckCircle2,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { HeroIllustration } from '../components/landing/HeroIllustration';
import { Badge, BlurText, Button, Card, Container } from '../components/ui';

const PROBLEMS = [
  {
    title: 'Career confusion',
    description:
      'Hundreds of tech roles exist—from backend engineering to MLOps—leaving undergraduates unsure which path fits their strengths.',
    icon: Compass,
  },
  {
    title: 'Unclear technical skill requirements',
    description:
      'University syllabi rarely spell out the exact tools, frameworks, and depth expected in real technical hiring.',
    icon: AlertTriangle,
  },
  {
    title: 'Scattered learning resources',
    description:
      'Students jump between random tutorials and playlists without knowing what to study first or when they are ready.',
    icon: Layers,
  },
  {
    title: 'Difficulty preparing for technical interviews',
    description:
      'Reading solutions passively is very different from explaining system trade-offs and problem-solving out loud.',
    icon: Mic,
  },
  {
    title: 'No personalized learning direction',
    description:
      'Generic study plans ignore your current semester, known languages, and target career—wasting precious study hours.',
    icon: Target,
  },
];

const CS_DOMAINS = [
  {
    name: 'Core Computer Science',
    description: 'Data Structures, Algorithms, Operating Systems, DBMS, and Computer Networks.',
    icon: Cpu,
    accent: 'bg-[#2555E8]/10 text-[#2555E8]',
  },
  {
    name: 'Programming Languages',
    description: 'C, C++, Java, Python, and JavaScript fundamentals with clean problem-solving patterns.',
    icon: Code2,
    accent: 'bg-[#FFD84D]/35 text-[#172554]',
  },
  {
    name: 'Web Development',
    description: 'Modern frontend architectures, REST APIs, databases, and full-stack deployment.',
    icon: Globe,
    accent: 'bg-[#2555E8]/10 text-[#2555E8]',
  },
  {
    name: 'AI and Machine Learning',
    description: 'Supervised learning, neural networks, LLM workflows, and applied data pipelines.',
    icon: BrainCircuit,
    accent: 'bg-[#FFD84D]/35 text-[#172554]',
  },
  {
    name: 'QA Engineering',
    description: 'Test automation, API testing, CI quality gates, and reliability engineering.',
    icon: ShieldCheck,
    accent: 'bg-[#2555E8]/10 text-[#2555E8]',
  },
  {
    name: 'Cloud and DevOps',
    description: 'Linux, containers, CI/CD pipelines, cloud infrastructure, and observability.',
    icon: Cloud,
    accent: 'bg-[#FFD84D]/35 text-[#172554]',
  },
  {
    name: 'Networking and Cybersecurity',
    description: 'Network protocols, application security, threat modeling, and defensive basics.',
    icon: Network,
    accent: 'bg-[#2555E8]/10 text-[#2555E8]',
  },
  {
    name: 'App Development',
    description: 'Cross-platform and native mobile engineering, state management, and offline sync.',
    icon: Smartphone,
    accent: 'bg-[#FFD84D]/35 text-[#172554]',
  },
  {
    name: 'Aptitude and Reasoning',
    description: 'Quantitative aptitude, logical reasoning, and structured campus placement prep.',
    icon: Calculator,
    accent: 'bg-[#2555E8]/10 text-[#2555E8]',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create your profile',
    description: 'Share your degree, current semester, programming languages, and areas of curiosity.',
  },
  {
    step: '02',
    title: 'Discover suitable careers',
    description: 'Explore CS roles aligned with your strengths instead of guessing blindly.',
  },
  {
    step: '03',
    title: 'Identify skill gaps',
    description: 'Compare what you already know against real role requirements to pinpoint gaps.',
  },
  {
    step: '04',
    title: 'Follow a personalized roadmap',
    description: 'Move through ordered subjects, chapters, and topics tailored to your weekly study hours.',
  },
  {
    step: '05',
    title: 'Practice technical questions',
    description: 'Test your understanding across core CS concepts, coding logic, and aptitude.',
  },
  {
    step: '06',
    title: 'Prepare with AI mock interviews',
    description: 'Practice explaining answers aloud with structured, role-aware AI interview feedback.',
  },
];

const JOURNEY_PILLARS = [
  'Profile & Skill Baseline',
  'Career Fit & Gap Analysis',
  'Structured CS Curriculum',
  'Industry-Aligned Roadmap',
  'Practice & Voice Mock Interviews',
];

function Reveal({ children, delay = 0, className = '' }) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function LandingPage() {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    });

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [prefersReducedMotion]);

  const scrollToSection = (id) => {
    const el = document.querySelector(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const blueprintGridStyle = {
    backgroundColor: '#F4F7FF',
    backgroundImage:
      'linear-gradient(to right, rgba(37, 85, 232, 0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(37, 85, 232, 0.065) 1px, transparent 1px)',
    backgroundSize: '36px 36px',
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FF] text-[#172033]">
      <Navbar />

      <main className="flex-1">
        {/* 1. HERO SECTION */}
        <section
          id="hero"
          style={blueprintGridStyle}
          className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28"
        >
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              <div className="lg:col-span-6 space-y-7">
                <Badge variant="yellow">
                  <Sparkles className="w-3.5 h-3.5" />
                  Built for CS &amp; Computer Engineering Students
                </Badge>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold text-[#172554] leading-[1.1]">
                  <BlurText
                    text="Your Skills Have a Direction. Your Future Has a Path."
                    delay={65}
                    animateBy="words"
                  />
                </h1>

                <p className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-xl">
                  Discover the right Computer Science career, understand your skill gaps, learn what
                  industry expects and prepare confidently for technical interviews — all in one
                  intelligent platform.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Link to="/sign-up">
                    <Button variant="primary" size="lg">
                      Start Your Journey
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => scrollToSection('#how-it-works')}
                  >
                    Explore Features
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <HeroIllustration />
              </div>
            </div>
          </Container>
        </section>

        {/* 2. PROBLEM SECTION */}
        <section id="problems" className="py-20 bg-white border-y border-[#E2E8F0]">
          <Container>
            <Reveal className="max-w-2xl mx-auto text-center mb-14 space-y-3">
              <Badge variant="blue">The Challenge</Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#172554]">
                Why Computer Science Students Feel Stuck
              </h2>
              <p className="text-[#64748B] text-base sm:text-lg">
                Hard work alone isn&apos;t enough when you don&apos;t have clarity on what matters
                for your target role.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {PROBLEMS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.title} delay={idx * 0.05}>
                    <Card hover className="p-6 h-full flex flex-col">
                      <div className="w-11 h-11 rounded-2xl bg-[#2555E8]/10 text-[#2555E8] flex items-center justify-center mb-4">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-bold text-[#172554] mb-2">{item.title}</h3>
                      <p className="text-sm text-[#64748B] leading-relaxed">{item.description}</p>
                    </Card>
                  </Reveal>
                );
              })}
            </div>
          </Container>
        </section>

        {/* 3. SOLUTION SECTION */}
        <section id="solution" style={blueprintGridStyle} className="py-20">
          <Container>
            <div className="bg-[#172554] text-white rounded-[2rem] p-8 sm:p-12 lg:p-14 relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#2555E8]/35 blur-3xl"
              />
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-7 space-y-5">
                  <Badge variant="yellow">The PathPilot AI Solution</Badge>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                    One Connected Journey from Classroom Concepts to Career Readiness
                  </h2>
                  <p className="text-blue-100/85 text-base sm:text-lg leading-relaxed">
                    PathPilot AI unifies career discovery, skill-gap diagnostics, structured CS
                    learning, live industry expectations, and AI mock interviews into a single
                    coherent workspace designed specifically for CS undergraduates.
                  </p>
                  <div className="pt-2">
                    <Link to="/sign-up">
                      <Button variant="accent" size="lg">
                        Create Free Student Account
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-3">
                  {JOURNEY_PILLARS.map((pillar, i) => (
                    <div
                      key={pillar}
                      className="flex items-center gap-3.5 bg-white/10 border border-white/15 rounded-2xl px-4 py-3.5 backdrop-blur-xs"
                    >
                      <span className="w-7 h-7 rounded-full bg-[#FFD84D] text-[#172554] text-xs font-extrabold flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <span className="text-sm font-semibold text-white">{pillar}</span>
                      <CheckCircle2 className="w-4 h-4 text-[#FFD84D] ml-auto shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Container>
        </section>

        {/* 4. EXPLORE COMPUTER SCIENCE DOMAINS */}
        <section id="domains" className="py-20 bg-white border-y border-[#E2E8F0]">
          <Container>
            <Reveal className="max-w-2xl mx-auto text-center mb-14 space-y-3">
              <Badge variant="blue">Explore Domains</Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#172554]">
                Every Core Computer Science Domain in One Place
              </h2>
              <p className="text-[#64748B] text-base sm:text-lg">
                Build strong fundamentals and branch into specialized engineering tracks with clear
                subject hierarchies.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {CS_DOMAINS.map((domain, idx) => {
                const Icon = domain.icon;
                return (
                  <Reveal key={domain.name} delay={idx * 0.03}>
                    <Card hover className="p-6 h-full flex flex-col">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${domain.accent}`}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      <h3 className="text-lg font-bold text-[#172554] mb-2">{domain.name}</h3>
                      <p className="text-sm text-[#64748B] leading-relaxed flex-1">
                        {domain.description}
                      </p>
                    </Card>
                  </Reveal>
                );
              })}
            </div>
          </Container>
        </section>

        {/* 5. HOW PATHPILOT WORKS */}
        <section id="how-it-works" style={blueprintGridStyle} className="py-20">
          <Container>
            <Reveal className="max-w-2xl mx-auto text-center mb-14 space-y-3">
              <Badge variant="yellow">How PathPilot Works</Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#172554]">
                Six Clear Steps to Interview Confidence
              </h2>
              <p className="text-[#64748B] text-base sm:text-lg">
                No guesswork—just a structured loop that turns your academic foundation into
                job-ready capability.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {STEPS.map((item, idx) => (
                <Reveal key={item.step} delay={idx * 0.05}>
                  <Card hover className="p-6 h-full relative overflow-hidden">
                    <span className="inline-block text-xs font-extrabold px-2.5 py-1 rounded-lg bg-[#2555E8] text-white mb-4">
                      Step {item.step}
                    </span>
                    <h3 className="text-lg font-bold text-[#172554] mb-2">{item.title}</h3>
                    <p className="text-sm text-[#64748B] leading-relaxed">{item.description}</p>
                  </Card>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>

        {/* 6. AI INTERVIEW COACH SECTION */}
        <section id="interview-coach" className="py-20 bg-white border-y border-[#E2E8F0]">
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <Reveal className="lg:col-span-6 space-y-5">
                <Badge variant="blue">
                  <Mic className="w-3.5 h-3.5" />
                  AI Interview Coach
                </Badge>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#172554] leading-tight">
                  Practice Explaining Technical Concepts Out Loud
                </h2>
                <p className="text-[#64748B] text-base sm:text-lg leading-relaxed">
                  Real technical interviews test how clearly you reason under pressure. PathPilot
                  AI&apos;s voice-based mock interview coach asks role-specific follow-up questions,
                  listens to your explanation, and highlights where your technical depth can improve.
                </p>
                <ul className="space-y-3 pt-1">
                  {[
                    'Role-tailored CS, system design, and behavioral prompts',
                    'Voice-first mock sessions with clear response transcripts',
                    'Actionable rubric feedback tied back to your skill gaps',
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-[#172033]">
                      <CheckCircle2 className="w-5 h-5 text-[#2555E8] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2">
                  <Link to="/sign-up">
                    <Button variant="primary" size="lg">
                      Try AI Interview Prep
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={0.1} className="lg:col-span-6">
                <Card className="p-4 sm:p-5 bg-[#172554] text-white border-[#1E3A8A] shadow-[0_24px_55px_-18px_rgba(23,37,84,0.45)] overflow-hidden">
                  {/* Interview Room Top Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-white/10">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-[#2555E8] text-white flex items-center justify-center shrink-0">
                        <Mic className="w-4 h-4" />
                      </span>
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-white leading-tight">
                          AI Voice Mock Interview Room
                        </p>
                        <p className="text-[11px] text-blue-200/80">
                          Backend Developer &bull; Medium &bull; Question 2 of 5
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-semibold text-emerald-300">
                        <Video className="w-3 h-3" />
                        Cam On
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-bold text-[#FFD84D] tabular-nums">
                        <Clock className="w-3 h-3" />
                        14:22
                      </span>
                    </div>
                  </div>

                  {/* Two-Pane Interviewer & Candidate Stage */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3.5">
                    {/* Left: AI Interviewer */}
                    <div className="rounded-2xl bg-[#0F1B3D] border border-white/10 p-3.5 flex flex-col justify-between gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-full bg-[#2555E8]/25 border border-[#2555E8] text-[#FFD84D] flex items-center justify-center shrink-0">
                            <Bot className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-white">Sarah Williams</p>
                            <p className="text-[10px] text-blue-200/75">Senior Technical Interviewer</p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#2555E8]/25 text-[10px] font-semibold text-blue-200">
                          <Volume2 className="w-3 h-3 text-[#FFD84D]" />
                          Speaking
                        </span>
                      </div>

                      <div className="rounded-xl bg-white/6 border border-white/10 p-3">
                        <p className="text-[11px] text-blue-100 leading-relaxed">
                          &ldquo;How would you design rate limiting for a public REST API, and what
                          trade-offs exist between token bucket and sliding window?&rdquo;
                        </p>
                      </div>
                    </div>

                    {/* Right: Candidate Camera & Live Mic */}
                    <div className="rounded-2xl bg-[#0F1B3D] border border-white/10 p-3.5 flex flex-col justify-between gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white">Candidate (You)</span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFD84D]/15 text-[10px] font-semibold text-[#FFD84D]">
                          <Mic className="w-3 h-3" />
                          Listening
                        </span>
                      </div>

                      {/* Stylized Camera Preview */}
                      <div className="rounded-xl bg-gradient-to-b from-[#1E3A8A]/40 to-[#0B132B] border border-white/10 h-20 flex flex-col items-center justify-center gap-1.5">
                        <div className="w-9 h-9 rounded-full bg-white/15 border border-white/25 flex items-center justify-center text-white">
                          <User className="w-4 h-4" />
                        </div>
                        <div className="flex items-center gap-1 h-4" aria-hidden="true">
                          {[8, 14, 10, 16, 11, 15, 9, 13, 8].map((h, i) => (
                            <span
                              key={i}
                              style={{ height: `${h}px` }}
                              className="w-1 rounded-full bg-[#FFD84D]"
                            />
                          ))}
                        </div>
                      </div>

                      <p className="text-[11px] text-blue-100/85 leading-relaxed line-clamp-2">
                        &ldquo;I would use Redis atomic counters with a sliding window or token
                        bucket depending on burst tolerance...&rdquo;
                      </p>
                    </div>
                  </div>

                  {/* Live 5-Point Rubric Strip */}
                  <div className="rounded-xl bg-white/8 border border-white/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-blue-100">
                      Live 5-Point Rubric Evaluation
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-white/10 text-blue-100">
                        Technical: 8.5/10
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-white/10 text-blue-100">
                        Clarity: 8/10
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#FFD84D] text-[#172554] font-bold">
                        Score: 84/100
                      </span>
                    </div>
                  </div>
                </Card>
              </Reveal>
            </div>
          </Container>
        </section>

        {/* 7. INDUSTRY INTELLIGENCE SECTION */}
        <section id="industry-intelligence" style={blueprintGridStyle} className="py-20">
          <Container>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <Reveal className="lg:col-span-5 order-2 lg:order-1">
                <Card className="p-6 sm:p-8 bg-white space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#FFD84D] text-[#172554] flex items-center justify-center">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#172554]">
                        Role-to-Skill Alignment
                      </h3>
                      <p className="text-xs text-[#64748B]">
                        Live hiring signals mapped to CS topics
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {[
                      {
                        icon: Briefcase,
                        title: 'Current Job Market Signals',
                        text: 'Aggregates real role expectations so your roadmap reflects what teams hire for today.',
                      },
                      {
                        icon: BookOpen,
                        title: 'Targeted Skill Prioritization',
                        text: 'Separates must-have core competencies from nice-to-have tools for your target role.',
                      },
                    ].map((card) => {
                      const Icon = card.icon;
                      return (
                        <div
                          key={card.title}
                          className="p-4 rounded-2xl bg-[#F6F8FF] border border-[#E2E8F0] flex items-start gap-3"
                        >
                          <Icon className="w-5 h-5 text-[#2555E8] shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-bold text-[#172554]">{card.title}</p>
                            <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                              {card.text}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              </Reveal>

              <Reveal delay={0.08} className="lg:col-span-7 order-1 lg:order-2 space-y-5">
                <Badge variant="yellow">Industry Intelligence</Badge>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#172554] leading-tight">
                  Learn What Industry Actually Expects—Not Outdated Checklists
                </h2>
                <p className="text-[#64748B] text-base sm:text-lg leading-relaxed">
                  Technology hiring evolves rapidly. PathPilot AI connects real-world job
                  requirements with your academic progress so you know which skills carry the highest
                  weight for internships, entry-level roles, and technical interviews.
                </p>
              </Reveal>
            </div>
          </Container>
        </section>

        {/* 8. FINAL CTA */}
        <section className="py-20 bg-white border-t border-[#E2E8F0]">
          <Container>
            <Reveal>
              <div className="bg-[#2555E8] rounded-[2rem] p-8 sm:p-14 text-center text-white relative overflow-hidden">
                <div
                  aria-hidden="true"
                  className="absolute -left-20 -bottom-20 w-64 h-64 rounded-full bg-[#FFD84D]/25 blur-3xl"
                />
                <div className="relative z-10 max-w-2xl mx-auto space-y-6">
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                    Stop Guessing Your Next Step. Start Building It.
                  </h2>
                  <p className="text-blue-100 text-base sm:text-lg">
                    Create your student account to map your skills, explore CS careers, and start
                    preparing with purpose.
                  </p>
                  <div className="pt-2">
                    <Link to="/sign-up">
                      <Button variant="accent" size="lg">
                        Build My Career Path
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          </Container>
        </section>
      </main>

      <Footer />
    </div>
  );
}
