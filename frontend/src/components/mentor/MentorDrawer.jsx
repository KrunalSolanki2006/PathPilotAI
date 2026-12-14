import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bot,
  X,
  Minus,
  Send,
  Plus,
  History,
  MessageSquare,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { studentService } from '../../services/studentService';

const QUICK_PROMPTS = [
  {
    label: 'Next roadmap step',
    prompt: 'What should I focus on next in my roadmap?',
  },
  {
    label: 'Fix top skill gap',
    prompt: 'Explain my highest-priority skill gap and how to close it',
  },
  {
    label: 'Suggest a project',
    prompt: 'Suggest a practical project for my target career',
  },
  {
    label: 'Interview questions',
    prompt: 'Give me 3 interview questions on my current target role',
  },
];

export function MentorDrawer({ open: controlledOpen, onClose, onOpen }) {
  const location = useLocation();
  const [internalOpen, setInternalOpen] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const isControlled = typeof controlledOpen === 'boolean';
  const isOpen = isControlled ? controlledOpen : internalOpen;

  const openWidget = () => {
    if (onOpen) onOpen();
    if (!isControlled) setInternalOpen(true);
  };

  const closeWidget = () => {
    setShowHistory(false);
    if (onClose) onClose();
    if (!isControlled) setInternalOpen(false);
  };

  // Extract activeTopicId if student is currently viewing a topic
  const topicMatch = location.pathname.match(/\/app\/learning\/topic\/([^/]+)/);
  const activeTopicId = topicMatch ? topicMatch[1] : null;

  const loadConversations = async () => {
    try {
      const res = await studentService.getMentorConversations();
      setConversations(res.data.conversations || []);
    } catch {
      // Silent fail on history list
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadConversations();
      setTimeout(() => inputRef.current?.focus(), 160);
    }
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending, isOpen]);

  const selectConversation = async (id) => {
    setError('');
    setShowHistory(false);
    try {
      const res = await studentService.getMentorConversation(id);
      setActiveConvId(res.data.conversation._id);
      setMessages(res.data.conversation.messages || []);
    } catch (err) {
      setError(err.message || 'Could not load conversation.');
    }
  };

  const startNewChat = () => {
    setActiveConvId(null);
    setMessages([]);
    setError('');
    setShowHistory(false);
    setTimeout(() => inputRef.current?.focus(), 80);
  };

  const handleSend = async (textOverride = null) => {
    const text = (textOverride ?? draft).trim();
    if (!text || sending) return;

    setError('');
    if (!textOverride) setDraft('');

    const optimisticUserMsg = { role: 'user', content: text };
    setMessages((prev) => [...prev, optimisticUserMsg]);
    setSending(true);

    try {
      const res = await studentService.sendMentorChat({
        conversationId: activeConvId,
        message: text,
        activeTopicId,
      });
      const conv = res.data.conversation;
      setActiveConvId(conv._id);
      setMessages(conv.messages || []);
      loadConversations();
    } catch (err) {
      setError(err.message || 'Unable to reach AI Mentor.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end pointer-events-none">
      <AnimatePresence mode="wait">
        {isOpen ? (
          <motion.section
            key="mentor-popover"
            aria-label="AI Mentor Chat"
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="pointer-events-auto w-[calc(100vw-2rem)] sm:w-[385px] h-[520px] max-h-[calc(100vh-3rem)] bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_20px_50px_-12px_rgba(23,37,84,0.22)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3.5 border-b border-[#E2E8F0] bg-white flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative shrink-0">
                  <div className="w-10 h-10 rounded-full bg-[#EEF2FF] border border-[#DCE4FF] flex items-center justify-center text-[#172554]">
                    <Bot className="w-5 h-5 text-[#2555E8]" />
                  </div>
                  <span
                    title="Online"
                    className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#22C55E] ring-2 ring-white"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[15px] font-bold text-[#172033] leading-tight truncate">
                    AI Mentor
                  </h2>
                  <p className="text-xs text-[#64748B] truncate mt-0.5">
                    Usually replies instantly
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {conversations.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowHistory((prev) => !prev)}
                    title="Recent chats"
                    aria-label="Recent chats"
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      showHistory
                        ? 'bg-[#EEF2FF] text-[#2555E8]'
                        : 'text-[#64748B] hover:text-[#172033] hover:bg-slate-100'
                    }`}
                  >
                    <History className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={startNewChat}
                  title="New chat"
                  aria-label="New chat"
                  className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={closeWidget}
                  title="Minimize"
                  aria-label="Minimize AI Mentor"
                  className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={closeWidget}
                  title="Close"
                  aria-label="Close AI Mentor"
                  className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Optional Collapsible Conversation History */}
            <AnimatePresence>
              {showHistory && conversations.length > 0 && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-b border-[#E2E8F0] bg-[#F6F8FF] overflow-hidden shrink-0"
                >
                  <div className="px-3.5 py-2.5 max-h-36 overflow-y-auto space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] px-1 mb-1">
                      Recent Conversations
                    </p>
                    {conversations.slice(0, 6).map((c) => (
                      <button
                        key={c._id}
                        type="button"
                        onClick={() => selectConversation(c._id)}
                        className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                          activeConvId === c._id
                            ? 'bg-[#2555E8] text-white'
                            : 'bg-white text-[#172033] hover:bg-slate-50 border border-[#E2E8F0]'
                        }`}
                      >
                        <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-75" />
                        <span className="truncate">{c.title}</span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-white">
              {messages.length === 0 ? (
                <div className="space-y-3">
                  <div>
                    <div className="inline-block max-w-[88%] rounded-2xl rounded-tl-sm bg-[#F3F5F9] px-4 py-3 text-[13.5px] leading-relaxed text-[#172033]">
                      Hi there! 👋 I&apos;m your AI Mentor.
                      <br />
                      How can I help you today?
                    </div>
                    <p className="text-[11px] text-[#94A3B8] mt-1.5 pl-1">Just now</p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {QUICK_PROMPTS.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => handleSend(item.prompt)}
                        className="px-3.5 py-1.5 rounded-full border border-[#DCE3EE] bg-white text-xs font-medium text-[#172033] hover:border-[#2555E8] hover:text-[#2555E8] hover:bg-[#F6F8FF] transition-colors cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed whitespace-pre-wrap ${
                        m.role === 'user'
                          ? 'bg-[#2555E8] text-white rounded-br-sm'
                          : 'bg-[#F3F5F9] text-[#172033] rounded-bl-sm'
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                ))
              )}

              {sending && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm px-3.5 py-2.5 bg-[#F3F5F9] text-xs text-[#64748B]">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2555E8]" />
                    <span>Thinking...</span>
                  </div>
                </div>
              )}

              {error && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2 text-xs text-rose-700">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Bottom Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="px-3.5 py-2.5 border-t border-[#E2E8F0] bg-white flex items-center gap-2 shrink-0"
            >
              <input
                ref={inputRef}
                type="text"
                placeholder="Type your message..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                disabled={sending}
                className="flex-1 min-w-0 bg-transparent px-1.5 py-1.5 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                aria-label="Send message"
                className="w-9 h-9 rounded-xl bg-[#2555E8] hover:bg-[#1E46C7] disabled:bg-[#2555E8]/50 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed shadow-xs"
              >
                {sending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
          </motion.section>
        ) : (
          <motion.button
            key="mentor-launcher"
            type="button"
            onClick={openWidget}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            aria-label="Open AI Mentor"
            className="pointer-events-auto group flex items-center gap-2.5 pl-2 pr-4 py-2 rounded-full bg-white border border-[#E2E8F0] shadow-[0_12px_30px_-6px_rgba(37,85,232,0.28)] hover:border-[#2555E8]/40 transition-all cursor-pointer"
          >
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-[#2555E8] text-white flex items-center justify-center shadow-xs">
                <Bot className="w-5 h-5" />
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#22C55E] ring-2 ring-white" />
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-bold text-[#172033] leading-tight">AI Mentor</p>
              <p className="text-[11px] text-[#64748B] leading-tight">Ask anything</p>
            </div>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
