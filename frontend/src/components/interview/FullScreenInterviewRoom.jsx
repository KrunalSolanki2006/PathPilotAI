import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Mic,
  MicOff,
  Video,
  Volume2,
  VolumeX,
  Pause,
  Play,
  Flag,
  Square,
  Send,
  Keyboard,
  RotateCcw,
  Loader2,
  Code2,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { Button } from '../ui';
import { studentService } from '../../services/studentService';
import { useToast } from '../../context/ToastContext';

export function FullScreenInterviewRoom({
  initialSession,
  initialQuestion,
  initialTts,
  onCompleted,
}) {
  const toast = useToast();
  const shouldReduceMotion = useReducedMotion();

  const [session, setSession] = useState(initialSession);
  const [currentQuestion, setCurrentQuestion] = useState(initialQuestion);
  const [currentStage, setCurrentStage] = useState(
    initialSession?.currentStage || 'Introduction'
  );
  const [responses, setResponses] = useState([]);

  // Room controls
  const [paused, setPaused] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(
    (initialSession?.durationMinutes || 15) * 60
  );
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [liveCaption, setLiveCaption] = useState('');
  const [micError, setMicError] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [lastTtsChunks, setLastTtsChunks] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Mandatory camera & text fallback & DSA scratchpad
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [showTextInput, setShowTextInput] = useState(
    initialSession?.mode === 'text'
  );
  const [textDraft, setTextDraft] = useState('');
  const [showCodePad, setShowCodePad] = useState(
    initialSession?.interviewType === 'dsa'
  );
  const [codeDraft, setCodeDraft] = useState('');

  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const videoStreamRef = useRef(null);
  const videoElemRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordTimerRef = useRef(null);
  const countdownRef = useRef(null);
  const recognitionRef = useRef(null);
  const autoSendOnStopRef = useRef(false);
  const activeAudioRef = useRef(null);
  const chatEndRef = useRef(null);
  const hasAutoEndedRef = useRef(false);
  const hasAskedFirstQuestionRef = useRef(false);

  const stopAllSpeech = () => {
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const speakWithBrowser = (text) => {
    if (
      voiceMuted ||
      !text ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1.0;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find(
        (v) => v.lang.startsWith('en') && /natural|google|aria|jenny|samantha/i.test(v.name)
      ) || voices.find((v) => v.lang.startsWith('en'));
    if (preferred) utterance.voice = preferred;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const playAudioOrFallback = async (ttsData, fallbackText) => {
    if (voiceMuted) return;

    if (!ttsData?.audioAvailable || !ttsData.chunks?.length) {
      speakWithBrowser(fallbackText);
      return;
    }

    stopAllSpeech();
    setLastTtsChunks(ttsData.chunks);
    setIsSpeaking(true);

    try {
      for (const chunk of ttsData.chunks) {
        await new Promise((resolve) => {
          const audio = new Audio(
            `data:${chunk.mimeType || 'audio/wav'};base64,${chunk.audioBase64}`
          );
          activeAudioRef.current = audio;
          audio.onended = resolve;
          audio.onerror = resolve;
          audio.play().catch(resolve);
        });
      }
    } finally {
      activeAudioRef.current = null;
      setIsSpeaking(false);
    }
  };

  const enableMandatoryCamera = async () => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      videoStreamRef.current = stream;
      const [videoTrack] = stream.getVideoTracks();
      if (videoTrack) {
        videoTrack.onended = () => {
          setCameraOn(false);
          setCameraError('Camera disconnected. Please enable your camera to continue.');
          speakWithBrowser('Please open your camera to continue the interview.');
        };
      }
      setCameraOn(true);
      setTimeout(() => {
        if (videoElemRef.current) {
          videoElemRef.current.srcObject = stream;
        }
      }, 50);
    } catch {
      setCameraOn(false);
      setCameraError(
        'Camera access is required to start the interview. Please allow camera permission and click Enable Camera.'
      );
      speakWithBrowser('Please open your camera to begin the interview.');
    }
  };

  // Request camera immediately on entering the interview room
  useEffect(() => {
    enableMandatoryCamera();
    return () => {
      stopAllSpeech();
      clearInterval(recordTimerRef.current);
      clearInterval(countdownRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (videoStreamRef.current) {
        videoStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Speak Question 1 only after candidate's camera is open
  useEffect(() => {
    if (cameraOn && !hasAskedFirstQuestionRef.current && initialQuestion) {
      hasAskedFirstQuestionRef.current = true;
      if (initialSession?.mode === 'voice') {
        playAudioOrFallback(initialTts, initialQuestion);
      }
    }
  }, [cameraOn]);

  // Session countdown timer (only runs while camera is on and interview is not paused)
  useEffect(() => {
    if (paused || !cameraOn) {
      clearInterval(countdownRef.current);
      return undefined;
    }
    countdownRef.current = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(countdownRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(countdownRef.current);
  }, [paused, cameraOn]);

  // Auto-shutdown & generate report when interview duration reaches 00:00
  useEffect(() => {
    if (remainingSeconds === 0 && !hasAutoEndedRef.current) {
      hasAutoEndedRef.current = true;
      toast.info('Interview duration completed. Generating your evaluation report...');
      handleEndInterview();
    }
  }, [remainingSeconds]);

  // Auto-scroll conversation panel
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [responses, currentQuestion, liveCaption]);

  const applyAnswerResponse = (data) => {
    setResponses((prev) => [...prev, data.response]);
    setCurrentQuestion(data.nextQuestion);
    if (data.currentStage) setCurrentStage(data.currentStage);
    setLiveCaption('');
    setRecordSeconds(0);
    if (session?.mode === 'voice') {
      playAudioOrFallback(data.tts, data.nextQuestion);
    }
  };

  const submitVoiceBlob = async (blob, captionFallback) => {
    if (!session || !blob) return;
    setSubmitting(true);
    try {
      const res = await studentService.submitVoiceAnswer(session._id, blob);
      applyAnswerResponse(res.data);
    } catch (err) {
      if (captionFallback && captionFallback.trim().length > 2) {
        try {
          const res = await studentService.submitTextAnswer(
            session._id,
            captionFallback.trim()
          );
          applyAnswerResponse(res.data);
          return;
        } catch {
          // fall through
        }
      }
      toast.error(err.message || 'Voice transcription failed. You can type your answer below.');
      setShowTextInput(true);
    } finally {
      setSubmitting(false);
    }
  };

  const startRecording = async () => {
    if (!cameraOn) {
      toast.info('Please open your camera first to start answering.');
      speakWithBrowser('Please open your camera to continue the interview.');
      return;
    }
    if (paused) {
      toast.info('Resume the interview before answering.');
      return;
    }
    stopAllSpeech();
    setMicError('');
    setLiveCaption('');

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError('Microphone not supported in this browser. Use Type Answer.');
      setShowTextInput(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      autoSendOnStopRef.current = true;

      let latestSpeechText = '';
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRec) {
        try {
          const recognition = new SpeechRec();
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.lang = 'en-US';
          recognition.onresult = (event) => {
            let combined = '';
            for (let i = 0; i < event.results.length; i += 1) {
              combined += event.results[i][0].transcript + ' ';
            }
            latestSpeechText = combined.trim();
            setLiveCaption(latestSpeechText);
          };
          recognition.onerror = () => {};
          recognition.start();
          recognitionRef.current = recognition;
        } catch {
          // ignore
        }
      }

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (recognitionRef.current) {
          try {
            recognitionRef.current.stop();
          } catch {
            // ignore
          }
        }
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (autoSendOnStopRef.current && blob.size > 0) {
          await submitVoiceBlob(blob, latestSpeechText);
        }
      };

      recorder.start();
      setRecording(true);
      setRecordSeconds(0);
      recordTimerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setMicError('Microphone permission denied. Use Type Answer below to continue.');
      setShowTextInput(true);
    }
  };

  const stopAndSendRecording = () => {
    clearInterval(recordTimerRef.current);
    autoSendOnStopRef.current = true;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const handleSubmitText = async (e) => {
    e.preventDefault();
    if (!session || !textDraft.trim()) return;
    stopAllSpeech();
    setSubmitting(true);
    try {
      const payloadText =
        session.interviewType === 'dsa' && codeDraft.trim()
          ? `${textDraft.trim()}\n\n[Code Approach]:\n${codeDraft.trim()}`
          : textDraft.trim();
      const res = await studentService.submitTextAnswer(session._id, payloadText);
      applyAnswerResponse(res.data);
      setTextDraft('');
    } catch (err) {
      toast.error(err.message || 'Failed to submit answer.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRepeatQuestion = async () => {
    if (lastTtsChunks.length > 0) {
      await playAudioOrFallback(
        { audioAvailable: true, chunks: lastTtsChunks },
        currentQuestion
      );
      return;
    }
    speakWithBrowser(currentQuestion);
  };

  const handleEndInterview = async () => {
    stopAllSpeech();
    if (recording) {
      autoSendOnStopRef.current = false;
      clearInterval(recordTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setRecording(false);
    }

    setSubmitting(true);
    try {
      const res = await studentService.finishInterview(session._id);
      toast.success('Interview completed! Performance report generated.');
      onCompleted(res.data);
    } catch (err) {
      toast.error(err.message || 'Unable to finalize interview.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const interviewerStatus = !cameraOn
    ? 'Waiting for Camera'
    : paused
    ? 'Interview Paused'
    : submitting
    ? 'Evaluating Response...'
    : recording
    ? 'Listening to Candidate'
    : isSpeaking
    ? 'Speaking Question'
    : 'Waiting for Your Answer';

  return (
    <div className="fixed inset-0 z-50 bg-[#0B132B] text-white flex flex-col overflow-hidden">
      {/* Top Room Status Bar */}
      <header className="h-16 px-4 sm:px-6 border-b border-white/10 bg-[#111C3D]/90 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#2555E8] text-white text-xs font-bold capitalize shrink-0">
            {session.interviewType}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">
              {session.careerTitle}
            </p>
            <p className="text-[11px] text-blue-200/80 capitalize truncate">
              {session.difficulty} • Stage: {currentStage} • Question {responses.length + 1}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold ${
              remainingSeconds <= 120
                ? 'bg-rose-500/20 border-rose-400/40 text-rose-200'
                : 'bg-white/5 border-white/15 text-[#FFD84D]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            {formatTime(remainingSeconds)}
          </div>

          <Button
            variant="accent"
            size="sm"
            onClick={handleEndInterview}
            loading={submitting}
          >
            <Flag className="w-3.5 h-3.5" />
            End Interview
          </Button>
        </div>
      </header>

      {/* Main Split Virtual Room */}
      <div className="flex-1 overflow-y-auto lg:overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 sm:p-6">
        {/* Left/Center Stage: Interviewer + Candidate Tiles */}
        <div className="lg:col-span-7 flex flex-col gap-4 min-h-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
            {/* A. AI Interviewer Tile */}
            <div className="rounded-3xl bg-[#172554] border border-white/15 p-6 flex flex-col items-center justify-between text-center relative overflow-hidden min-h-[260px]">
              <div className="w-full flex items-center justify-between text-[11px] text-blue-200">
                <span>Technology Hiring Team</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-semibold ${
                    isSpeaking
                      ? 'bg-[#2555E8] text-white'
                      : recording
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-white/10 text-blue-100'
                  }`}
                >
                  {interviewerStatus}
                </span>
              </div>

              {/* Avatar + Speaking Animation */}
              <div className="relative my-4 flex items-center justify-center w-28 h-28">
                {(isSpeaking || recording || submitting) && !shouldReduceMotion && (
                  <motion.div
                    animate={{ scale: [1, 1.26, 1], opacity: [0.45, 0.1, 0.45] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                    className={`absolute inset-0 rounded-full ${
                      recording
                        ? 'bg-emerald-400'
                        : submitting
                        ? 'bg-[#FFD84D]'
                        : 'bg-[#2555E8]'
                    }`}
                  />
                )}
                <div className="relative z-10 w-24 h-24 rounded-full bg-gradient-to-br from-[#2555E8] to-[#1E3A8A] border-2 border-[#FFD84D] flex items-center justify-center shadow-lg">
                  {submitting ? (
                    <Loader2 className="w-9 h-9 text-[#FFD84D] animate-spin" />
                  ) : (
                    <span className="text-2xl font-extrabold text-[#FFD84D]">
                      {(session.interviewerName || 'SW')
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <h2 className="text-base font-bold text-white">
                  {session.interviewerName || 'Sarah Williams'}
                </h2>
                <p className="text-xs text-blue-200/85">
                  {session.interviewerTitle || 'Senior Technical Interviewer'}
                </p>
              </div>
            </div>

            {/* B. Candidate Tile (Full-bleed Video when Camera On, Compact Card when Off) */}
            <div className="rounded-3xl bg-[#111C3D] border border-white/15 relative overflow-hidden min-h-[260px] flex flex-col justify-between">
              {cameraOn && (
                <video
                  ref={videoElemRef}
                  autoPlay
                  playsInline
                  muted
                  className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
                />
              )}

              {/* Top Overlay Bar */}
              <div
                className={`relative z-10 w-full flex items-center justify-between text-[11px] px-5 pt-4 pb-2 ${
                  cameraOn
                    ? 'bg-gradient-to-b from-black/65 to-transparent text-white'
                    : 'text-blue-200'
                }`}
              >
                <span className="font-semibold">Candidate</span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold ${
                    recording
                      ? 'bg-emerald-500/80 text-white'
                      : cameraOn
                      ? 'bg-black/50 backdrop-blur-xs text-slate-100'
                      : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {recording ? (
                    <>
                      <Mic className="w-3 h-3" /> Speaking ({formatTime(recordSeconds)})
                    </>
                  ) : (
                    <>
                      <MicOff className="w-3 h-3" /> Mic Idle
                    </>
                  )}
                </span>
              </div>

              {!cameraOn && (
                <div className="relative z-10 my-4 px-5 flex flex-col items-center text-center gap-3">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center border-2 bg-amber-500/15 border-[#FFD84D] text-[#FFD84D]">
                    <Video className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-white">
                      Camera Required to Start Interview
                    </p>
                    <p className="text-[11px] text-slate-300 max-w-xs">
                      {cameraError || 'Please allow camera access so the interview can begin.'}
                    </p>
                  </div>
                  <Button variant="accent" size="sm" onClick={enableMandatoryCamera}>
                    <Video className="w-3.5 h-3.5" />
                    Enable Camera
                  </Button>
                </div>
              )}

              {/* Bottom Overlay Prompt */}
              <div
                className={`relative z-10 w-full px-5 pb-4 pt-3 text-center ${
                  cameraOn
                    ? 'bg-gradient-to-t from-black/75 via-black/35 to-transparent text-white/95'
                    : 'text-blue-200/75'
                }`}
              >
                <p className="text-xs">
                  {!cameraOn
                    ? 'Interviewer will ask Question 1 once your camera is on'
                    : recording
                    ? 'Speak clearly — click Stop & Send when finished'
                    : 'Click Tap to Answer below when ready'}
                </p>
              </div>
            </div>
          </div>

          {/* Current Question Banner (Held until camera is open) */}
          <div className="rounded-2xl bg-white/8 border border-white/15 p-5">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#FFD84D]">
                {cameraOn
                  ? `Current Question • ${currentStage}`
                  : 'Camera Check Required'}
              </span>
              {cameraOn && session.interviewType === 'dsa' && (
                <button
                  type="button"
                  onClick={() => setShowCodePad((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFD84D] hover:underline cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  {showCodePad ? 'Hide Code Pad' : 'Open Code Pad'}
                </button>
              )}
            </div>
            <p className="text-sm sm:text-base font-semibold text-white leading-relaxed">
              {cameraOn
                ? currentQuestion
                : 'Please open your camera to begin the interview. The interviewer is waiting for your video feed.'}
            </p>
          </div>

          {/* DSA Code Scratchpad (optional for DSA interviews) */}
          {showCodePad && (
            <div className="rounded-2xl bg-[#0F172A] border border-white/15 p-4 space-y-2">
              <p className="text-xs font-bold text-[#FFD84D]">
                Algorithm / Code Scratchpad ({session.programmingLanguage || 'Pseudocode'})
              </p>
              <textarea
                rows={4}
                value={codeDraft}
                onChange={(e) => setCodeDraft(e.target.value)}
                placeholder="// Draft your approach, complexity, or code here..."
                className="w-full rounded-xl bg-[#0B132B] border border-white/15 p-3 text-xs font-mono text-emerald-200 focus:outline-none focus:border-[#2555E8]"
              />
            </div>
          )}

          {micError && (
            <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center gap-2 text-xs text-rose-100">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{micError}</span>
            </div>
          )}

          {showTextInput && cameraOn && (
            <form
              onSubmit={handleSubmitText}
              className="rounded-2xl bg-[#111C3D] border border-white/15 p-4 flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={textDraft}
                onChange={(e) => setTextDraft(e.target.value)}
                placeholder="Type your response here and press Send..."
                className="flex-1 rounded-xl bg-[#0B132B] border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#2555E8]"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                loading={submitting}
                disabled={!textDraft.trim()}
              >
                <Send className="w-4 h-4" />
                Send Answer
              </Button>
            </form>
          )}
        </div>

        {/* E. Right Panel: Live Conversation & Transcript */}
        <div className="lg:col-span-5 rounded-3xl bg-[#111C3D] border border-white/15 flex flex-col min-h-[320px] lg:h-full overflow-hidden">
          <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between shrink-0">
            <h3 className="text-sm font-bold text-white">Live Conversation</h3>
            <span className="text-[11px] font-semibold text-blue-200">
              {responses.length} answered
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
            {responses.map((r, i) => (
              <div key={r._id || i} className="space-y-2">
                <div className="p-3.5 rounded-2xl bg-[#172554] border border-white/10">
                  <p className="text-[10px] font-bold text-[#FFD84D] uppercase mb-1">
                    {session.interviewerName || 'Interviewer'} • Q{i + 1}
                  </p>
                  <p className="text-white/95 leading-relaxed">{r.questionText}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#2555E8]/25 border border-[#2555E8]/40 ml-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-blue-200 uppercase">
                      You (Transcribed)
                    </span>
                    <span className="text-[10px] font-bold text-[#FFD84D]">
                      {r.evaluation?.score ?? 0}/10
                    </span>
                  </div>
                  <p className="text-white/95 leading-relaxed">{r.transcript}</p>
                </div>
              </div>
            ))}

            {/* Current active question (only shown once camera is open) */}
            <div className="p-3.5 rounded-2xl bg-[#172554] border border-[#FFD84D]/35">
              <p className="text-[10px] font-bold text-[#FFD84D] uppercase mb-1">
                {session.interviewerName || 'Interviewer'} •{' '}
                {cameraOn ? `Q${responses.length + 1}` : 'Setup'}
              </p>
              <p className="text-white leading-relaxed">
                {cameraOn
                  ? currentQuestion
                  : 'Please open your camera so we can begin the interview.'}
              </p>
            </div>

            {/* Live captions while recording */}
            {recording && (
              <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 ml-4">
                <p className="text-[10px] font-bold text-emerald-300 uppercase mb-1">
                  Live Speech Captions
                </p>
                <p className="text-white/95 leading-relaxed">
                  {liveCaption || 'Listening...'}
                </p>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>
        </div>
      </div>

      {/* Bottom Video-Call Control Dock */}
      <footer className="px-4 py-3.5 border-t border-white/10 bg-[#111C3D]/95 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 shrink-0">
        <button
          type="button"
          onClick={() => {
            if (!paused) stopAllSpeech();
            setPaused((p) => !p);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
        >
          {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          {paused ? 'Resume' : 'Pause'}
        </button>

        {session.mode === 'voice' && (
          <>
            {!recording ? (
              <button
                type="button"
                disabled={submitting || paused || !cameraOn}
                onClick={startRecording}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FFD84D] text-[#172554] text-xs sm:text-sm font-extrabold shadow-lg hover:brightness-105 disabled:opacity-50 transition-all cursor-pointer"
              >
                <Mic className="w-4 h-4" />
                Tap to Answer
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={stopAndSendRecording}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-500 text-white text-xs sm:text-sm font-extrabold shadow-lg hover:bg-emerald-600 disabled:opacity-50 transition-all cursor-pointer"
              >
                <Square className="w-4 h-4 fill-white" />
                Stop &amp; Send ({formatTime(recordSeconds)})
              </button>
            )}
          </>
        )}

        {session.mode === 'voice' && (
          <>
            <button
              type="button"
              onClick={() => {
                if (!voiceMuted) stopAllSpeech();
                setVoiceMuted((m) => !m);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              {voiceMuted ? (
                <VolumeX className="w-4 h-4 text-rose-300" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#FFD84D]" />
              )}
              {voiceMuted ? 'Muted' : 'Voice On'}
            </button>

            <button
              type="button"
              onClick={handleRepeatQuestion}
              disabled={isSpeaking || voiceMuted || !cameraOn}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-45 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Repeat
            </button>
          </>
        )}

        <button
          type="button"
          disabled={!cameraOn}
          onClick={() => setShowTextInput((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-45 text-xs font-semibold text-white transition-colors cursor-pointer"
        >
          <Keyboard className="w-4 h-4" />
          Type
        </button>
      </footer>
    </div>
  );
}
