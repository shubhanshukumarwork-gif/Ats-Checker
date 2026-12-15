import React, { useEffect, useRef, useState } from 'react';
import {
  ChatBubbleLeftRightIcon,
  PaperAirplaneIcon,
  SparklesIcon,
  WrenchScrewdriverIcon,
} from '@heroicons/react/24/outline';
import Card from '../common/Card';
import Button from '../common/Button';
import { resumeService } from '../../services/resume';
import type { ResumeAnalysis } from '../../types';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  source?: 'gemini' | 'assistant';
}

interface ResumeFixChatProps {
  resumeId?: string;
  analysis?: ResumeAnalysis | null;
  onApplyAutoFix?: () => void;
  applyButtonLabel?: string;
}

const QUICK_PROMPTS = [
  'Rewrite my weak bullets using Google XYZ formula',
  'Will my resume pass? How do I reach 85+?',
  'Where should I add missing keywords?',
  'Write an ATS-friendly summary for this role',
];

const ResumeFixChat: React.FC<ResumeFixChatProps> = ({
  resumeId,
  analysis,
  onApplyAutoFix,
  applyButtonLabel = 'Apply Auto-Fixes to Resume',
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: analysis
        ? `Hi! I reviewed ${analysis.fileName || 'your resume'} (${analysis.scores.overall}% overall). Ask me to rewrite weak bullets, place missing keywords, or click "${applyButtonLabel}" to fix detected issues automatically.`
        : 'Hi! I am your free ATS Resume Fix Assistant. Ask me how to fix weak bullets, calibrate for Fresher or FAANG roles, or place missing keywords.',
    },
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages.length, isSending]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    try {
      setIsSending(true);
      const res = await resumeService.chatWithAssistant({
        resumeId,
        question: trimmed,
        analysis,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.reply,
          source: res.source,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: (err as Error).message || 'Could not process question right now.',
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  return (
    <Card className="no-print">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 flex items-center justify-center">
            <ChatBubbleLeftRightIcon className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">AI Resume Fix Assistant</h3>
            <p className="text-xs text-gray-500">
              Auto-scrolls to every fix • 100% free bullet rewrites &amp; keyword help
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onApplyAutoFix && (
            <Button size="sm" variant="outline" onClick={onApplyAutoFix}>
              <WrenchScrewdriverIcon className="h-4 w-4 mr-1.5" />
              {applyButtonLabel}
            </Button>
          )}
          <span className="px-2.5 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
            100% Free
          </span>
        </div>
      </div>

      {/* Quick Fix Prompts */}
      <div className="flex flex-wrap gap-2 mb-4">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={isSending}
            onClick={() => void sendQuestion(prompt)}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-full transition cursor-pointer disabled:opacity-50"
          >
            <SparklesIcon className="h-3.5 w-3.5" />
            <span>{prompt}</span>
          </button>
        ))}
      </div>

      {/* Messages */}
      <div
        ref={messagesContainerRef}
        className="space-y-3 max-h-80 overflow-y-auto p-3 bg-gray-50 rounded-xl border border-gray-200 mb-4"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm whitespace-pre-line leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-800 border border-gray-200 shadow-xs'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {isSending && (
          <div className="text-xs text-gray-500 italic px-2">Generating tailored fixes...</div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask how to fix a bullet, missing skill, or FAANG readiness..."
          className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
        />
        <Button type="submit" size="sm" isLoading={isSending} disabled={!input.trim()}>
          <PaperAirplaneIcon className="h-4 w-4 mr-1" />
          Ask
        </Button>
      </form>
    </Card>
  );
};

export default ResumeFixChat;
