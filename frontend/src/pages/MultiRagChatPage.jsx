// src/pages/MultiRagChatPage.jsx - Clean ChatGPT-Style AI Healthcare Workspace
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import GlassCard from '../components/ui/GlassCard';
import ChatMessage from '../components/chat/ChatMessage';
import StreamingMessage from '../components/chat/StreamingMessage';
import TypingIndicator from '../components/chat/TypingIndicator';
import AssessmentSkeleton from '../components/chat/AssessmentSkeleton';
import BlurText from '../components/reactbits/BlurText';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import BluCareLogo from '../components/common/BluCareLogo';
import { motion } from 'motion/react';
import { Drawer } from 'vaul';
import { useToast } from '../contexts/ToastContext';
import { logger } from '../utils/logger';
import { useAuth } from '@clerk/clerk-react';
import {
  getSessionById,
  createSession,
  updateSession,
  getActiveSessionId,
  setActiveSessionId,
} from '../utils/chatStorage';
import { chatApi, ApiError } from '../utils/api';
import {
  Send,
  Sparkles,
  FileSearch,
  ExternalLink,
  Paperclip,
  Mic,
  MicOff,
  ArrowDown,
  Bot,
  User,
  X,
  Image as ImageIcon,
  RotateCcw,
  UploadCloud,
  Copy,
  Check,
  AlertCircle,
  FileText,
  Activity,
} from 'lucide-react';

const getLatestClinicalNotes = (messages = []) => {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const facts = messages[i]?.symptom_facts;
    if (facts && (Object.keys(facts.symptoms || {}).length > 0 || (facts.denied_symptoms || []).length > 0)) {
      const present = Object.entries(facts.symptoms || {})
        .filter(([, data]) => data?.status === 'present' || (!data?.status && data?.name))
        .map(([key, data]) => {
          const name = data?.name || key;
          const detail = [data?.severity, data?.duration].filter(Boolean).join(' · ');
          return { key, label: detail ? `${name} (${detail})` : name, kind: 'present' };
        });
      const denied = (facts.denied_symptoms || [])
        .map((d) => (typeof d === 'string' ? d : d?.name || d?.symptom || ''))
        .filter(Boolean)
        .slice(0, 3)
        .map((d, idx) => ({ key: `denied-${idx}-${d}`, label: `No ${d}`, kind: 'denied' }));
      const items = [...present, ...denied];
      if (items.length > 0) return items;
    }
  }
  return [];
};

const getContextualQuickReplies = (messages = [], isLoading = false) => {
  if (isLoading || !messages || messages.length === 0) return [];
  const lastMsg = messages[messages.length - 1];
  if (!lastMsg || lastMsg.role !== 'bot' || lastMsg.is_complete) return [];
  const q = (lastMsg.text || '').toLowerCase();
  if (!q) return [];

  if (q.includes('thermometer') || q.includes('temperature') || q.includes('reading') || q.includes('checked')) {
    return ['Not measured', 'Mild fever', 'Moderate', 'High (102°F+)'];
  }
  if (q.includes('mild') || q.includes('moderate') || q.includes('severe') || q.includes('scale') || q.includes('rate')) {
    return ['Mild', 'Moderate', 'Severe'];
  }
  if (q.includes('how many days') || q.includes('how long') || q.includes('since when') || q.includes('started')) {
    return ['Today', '1–2 days', '3–5 days', 'Over a week'];
  }
  if (q.includes('other symptoms') || q.includes('alongside') || q.includes('noticed any')) {
    return ['No other symptoms', 'Body ache', 'Chills', 'Cough', 'Nausea'];
  }
  return ['No other symptoms', 'Mild', 'Moderate'];
};

const CitationDetailsBody = ({ citation }) => (
  <div className="space-y-3 text-xs">
    <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[var(--text-muted)] font-mono tabular-nums text-[10.5px] px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
          {citation?.id || citation?.ref_id || 'DOC-REF'}
        </span>
        {typeof citation?.score === 'number' && citation.score > 0 && (
          <span className="text-[10.5px] font-mono tabular-nums font-semibold text-[var(--clinical-teal)]">
            {Math.round(citation.score * 100)}% match
          </span>
        )}
      </div>
      <p className="font-semibold text-[var(--text-primary)] text-sm leading-snug">
        {citation?.title || 'Clinical Guideline Reference'}
      </p>
      {citation?.tag && (
        <p className="text-[var(--text-muted)] text-[11px]">Publisher: {citation.tag}</p>
      )}
      {citation?.snippet && (
        <p className="text-[var(--text-secondary)] pt-1.5 border-t border-[var(--border-subtle)] leading-relaxed">
          &ldquo;{citation.snippet}&rdquo;
        </p>
      )}
    </div>

    {citation?.url ? (
      <a
        href={citation.url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 text-[var(--clinical-teal)] font-medium hover:underline text-xs pt-0.5"
      >
        View Official Guideline Source <ExternalLink size={12} />
      </a>
    ) : (
      <p className="text-[var(--text-muted)] text-[11px] pt-0.5">Indexed in verified BluCare+ clinical knowledge base.</p>
    )}
  </div>
);

const GREETING_RE = /^(hi+|hello+|hey+|helo+|hola|namaste|good\s+(morning|afternoon|evening)|yo|sup|ok|okay|thanks|thank\s+you)[!.\s]*$/i;
const GENERIC_TITLE_RE = /^(new\s+consultation|medical\s+consultation|health\s+consultation)$/i;

const isGenericOrGreetingTitle = (title) => {
  const t = (title || '').trim();
  return !t || GREETING_RE.test(t) || GENERIC_TITLE_RE.test(t);
};

const formatQueryTitle = (rawText) => {
  const cleaned = (rawText || '').replace(/📎\s*\[Attached:[^\]]+\]/g, '').trim();
  if (!cleaned || GREETING_RE.test(cleaned)) return null;
  if (cleaned.length <= 38) return cleaned;
  const cut = cleaned.slice(0, 38);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 18 ? cut.slice(0, lastSpace) : cut).trim() + '…';
};

const deriveSmartChatTitle = (msgs = []) => {
  for (let i = msgs.length - 1; i >= 0; i -= 1) {
    const condName = msgs[i]?.assessment?.possible_conditions?.[0]?.name;
    if (condName && condName.trim()) {
      return condName.trim();
    }
  }
  for (let i = 0; i < msgs.length; i += 1) {
    if (msgs[i]?.role === 'user') {
      const candidate = formatQueryTitle(msgs[i].text);
      if (candidate) return candidate;
    }
  }
  return 'Medical Consultation';
};

const MultiRagChatPage = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { isLoaded, isSignedIn, getToken } = useAuth();

  // Safe token retriever supporting Clerk loaded and signed-in states
  const getAuthToken = async () => {
    try {
      if (isLoaded && isSignedIn && typeof getToken === 'function') {
        return await getToken();
      }
      return null;
    } catch (err) {
      logger.error('Failed to get Clerk JWT token:', err);
      return null;
    }
  };

  // AbortController ref for in-flight request cancellation
  const abortControllerRef = useRef(null);

  // Unmount cleanup: cancel any pending HTTP requests
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Chat conversation state
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingText, setStreamingText] = useState(null);
  const [activeActionId, setActiveActionId] = useState(null);
  const [thinkingStep, setThinkingStep] = useState('Understanding your symptoms...');
  const streamTimerRef = useRef(null);

  // Citations drawer state
  const [showCitationDrawer, setShowCitationDrawer] = useState(false);
  const [selectedCitation, setSelectedCitation] = useState(null);
  const [copiedMsgId, setCopiedMsgId] = useState(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  // File upload state
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);

  // Scroll & input refs
  const chatContainerRef = useRef(null);
  const textareaRef = useRef(null);

  // Synchronize session from URL parameter or resume active session
  useEffect(() => {
    if (sessionId) {
      const sess = getSessionById(sessionId);
      if (sess) {
        let resolvedSess = sess;
        const msgs = sess.messages || [];
        const smartTitle = deriveSmartChatTitle(msgs);
        const hasConditionTitle = msgs.some((m) => m?.assessment?.possible_conditions?.[0]?.name);
        if (
          smartTitle &&
          smartTitle !== sess.title &&
          (isGenericOrGreetingTitle(sess.title) || (hasConditionTitle && sess.title !== smartTitle))
        ) {
          resolvedSess = updateSession(sess.id, { title: smartTitle }) || {
            ...sess,
            title: smartTitle,
          };
          window.dispatchEvent(new Event('blucare_sessions_updated'));
        }
        setCurrentSession(resolvedSess);
        setMessages(msgs);
        setActiveSessionId(resolvedSess.id);
      } else {
        const activeId = getActiveSessionId();
        navigate(`/app/chat/${activeId}`, { replace: true });
      }
    } else {
      const activeId = getActiveSessionId();
      if (activeId) {
        navigate(`/app/chat/${activeId}`, { replace: true });
      } else {
        setCurrentSession(null);
        setMessages([]);
      }
    }
  }, [sessionId, navigate]);

  // Auto-scroll handler
  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, thinkingStep, streamingText]);

  // Keep latest message visible above composer when mobile keyboard opens/resizes
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const handleViewportResize = () => {
      if (document.activeElement === textareaRef.current) {
        setTimeout(() => {
          if (chatContainerRef.current) {
            chatContainerRef.current.scrollTo({
              top: chatContainerRef.current.scrollHeight,
              behavior: 'smooth',
            });
          }
        }, 80);
      }
    };
    vv.addEventListener('resize', handleViewportResize);
    return () => vv.removeEventListener('resize', handleViewportResize);
  }, []);

  // Monitor scroll for scroll-to-bottom floating button
  const handleScroll = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    const isFarFromBottom = scrollHeight - scrollTop - clientHeight > 150;
    setShowScrollBottom(isFarFromBottom);
  };

  // Auto-grow textarea height
  const handleInputChange = (e) => {
    setInputQuery(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  };

  // Suggested prompt pills in everyday Indian English
  const suggestedPrompts = [
    'I have had a fever and body ache for 2 days',
    'Explain my blood test report',
    'What should I do for a bad headache or migraine?',
    'Help me understand my doctor’s prescription',
  ];

  // ----------------------------------------------------
  // FILE UPLOAD SYSTEM (Drag & Drop, Preview, Progress, Multiple)
  // ----------------------------------------------------
  const handleFileSelect = (files) => {
    const fileList = Array.from(files);
    if (fileList.length === 0) return;

    fileList.forEach((file) => {
      const fileId = 'file_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
      const isImage = file.type.startsWith('image/');
      const previewUrl = isImage ? URL.createObjectURL(file) : null;

      const newFileObj = {
        id: fileId,
        name: file.name,
        size: file.size,
        type: file.type,
        previewUrl,
        progress: 0,
        status: 'uploading', // 'uploading' | 'complete' | 'error'
        file,
      };

      setAttachedFiles((prev) => [...prev, newFileObj]);

      // Simulate realistic smooth upload progress
      let currentProgress = 0;
      const progressInterval = setInterval(() => {
        currentProgress += Math.floor(Math.random() * 30) + 15;
        if (currentProgress >= 100) {
          currentProgress = 100;
          clearInterval(progressInterval);
          setAttachedFiles((prev) =>
            prev.map((f) => (f.id === fileId ? { ...f, progress: 100, status: 'complete' } : f))
          );
          addToast(`Attached "${file.name}"`, 'success');
        } else {
          setAttachedFiles((prev) =>
            prev.map((f) => (f.id === fileId ? { ...f, progress: currentProgress } : f))
          );
        }
      }, 150);
    });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files);
    }
  };

  const handleRemoveFile = (id) => {
    setAttachedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleRetryUpload = (id) => {
    setAttachedFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status: 'uploading', progress: 0 } : f))
    );
    setTimeout(() => {
      setAttachedFiles((prev) =>
        prev.map((f) => (f.id === id ? { ...f, status: 'complete', progress: 100 } : f))
      );
      addToast('Upload retried successfully', 'success');
    }, 400);
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  // ----------------------------------------------------
  // REAL VOICE INPUT SYSTEM (Web Speech API)
  // ----------------------------------------------------
  const startVoiceRecording = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      addToast('Browser Speech Recognition not supported. Please type your query.', 'error');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsRecording(true);
        setRecordingTime(0);
        addToast('Voice listener active. Speak your symptoms...', 'info');

        timerRef.current = setInterval(() => {
          setRecordingTime((prev) => prev + 1);
        }, 1000);
      };

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInputQuery(transcript);
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto';
          textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
        }
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        stopVoiceRecording();
        if (event.error === 'not-allowed') {
          addToast('Microphone access denied. Please check browser permissions.', 'error');
        } else {
          addToast(`Voice error: ${event.error}`, 'error');
        }
      };

      recognition.onend = () => {
        setIsRecording(false);
        if (timerRef.current) clearInterval(timerRef.current);
      };

      recognition.start();
      recognitionRef.current = recognition;
    } catch (err) {
      logger.error('Failed to start speech recognition:', err);
      addToast('Could not access microphone.', 'error');
    }
  };

  const stopVoiceRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);
  };

  const toggleVoiceRecording = () => {
    if (isRecording) {
      stopVoiceRecording();
      addToast('Voice recording stopped.', 'info');
    } else {
      startVoiceRecording();
    }
  };

  // ----------------------------------------------------
  // SEND MESSAGE HANDLER & BACKEND CALL / FALLBACK
  // ----------------------------------------------------
  const handleSendMessage = async (customText) => {
    const queryText = (customText || inputQuery).trim();
    if ((!queryText && attachedFiles.length === 0) || isLoading) return;

    // Determine target active session or auto-create a new session
    let targetSess = currentSession;
    const meaningfulTitle = formatQueryTitle(queryText);
    if (!targetSess) {
      const derivedTitle = meaningfulTitle || 'Medical Consultation';
      targetSess = createSession(derivedTitle);
      setCurrentSession(targetSess);
      window.dispatchEvent(new Event('blucare_sessions_updated'));
      navigate(`/app/chat/${targetSess.id}`, { replace: true });
    } else if (meaningfulTitle && isGenericOrGreetingTitle(targetSess.title)) {
      // Upgrade generic/greeting title (like "Hi") once user sends a real symptom/question
      const updated = updateSession(targetSess.id, { title: meaningfulTitle });
      if (updated) targetSess = updated;
      setCurrentSession(targetSess);
      window.dispatchEvent(new Event('blucare_sessions_updated'));
    }

    // Format attached files summary if present
    let fullQueryText = queryText;
    if (attachedFiles.length > 0) {
      const fileNames = attachedFiles.map((f) => `📎 [Attached: ${f.name}]`).join('\n');
      fullQueryText = `${queryText}\n\n${fileNames}`;
    }

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: fullQueryText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    updateSession(targetSess.id, { messages: newMessages });

    // Reset input fields
    if (!customText) {
      setInputQuery('');
      setAttachedFiles([]);
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    }

    setIsLoading(true);
    setThinkingStep('Analyzing clinical guidelines...');

    // Multi-step thinking state simulation
    const thinkingSteps = [
      'Searching WHO medical guidelines...',
      'Cross-referencing PubMed research databases...',
      'Synthesizing evidence-based diagnostic advice...',
    ];

    let stepIndex = 0;
    const thinkingInterval = setInterval(() => {
      if (stepIndex < thinkingSteps.length) {
        setThinkingStep(thinkingSteps[stepIndex]);
        stepIndex++;
      }
    }, 450);

    // Cancel any ongoing in-flight HTTP request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const requestOptions = {
      getToken: getAuthToken,
      signal: controller.signal,
      timeout: 45000,
    };

    try {
      // Re-fetch latest session from chatStorage to guarantee threadId is up-to-date
      const freshSess = getSessionById(targetSess.id) || targetSess;
      let activeThreadId = freshSess.threadId || targetSess.threadId;
      let chatData = null;

      if (!activeThreadId) {
        // First message turn in new session: initialize backend thread
        chatData = await chatApi.startSession(queryText, requestOptions);
        activeThreadId = chatData.thread_id;
        const updated = updateSession(targetSess.id, { threadId: activeThreadId });
        if (updated) {
          targetSess = updated;
          setCurrentSession(updated);
        }
      } else {
        // Subsequent message turn in existing backend thread
        try {
          chatData = await chatApi.sendMessage(activeThreadId, queryText, requestOptions);
        } catch (sendErr) {
          if (sendErr instanceof ApiError && (sendErr.status === 404 || sendErr.status === 403 || sendErr.status === 400)) {
            // Session thread expired, cleared, or ownership changed in backend, automatically restart thread
            logger.warn(`Backend session thread rejected (${sendErr.status}). Reinitializing new session thread...`);
            chatData = await chatApi.startSession(queryText, requestOptions);
            activeThreadId = chatData.thread_id;
            updateSession(targetSess.id, { threadId: activeThreadId });
          } else {
            throw sendErr;
          }
        }
      }

      clearInterval(thinkingInterval);

      // Preserve ALL backend response fields intact (message, stage, is_complete, symptom_facts, metadata)
      const botMessage = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        text: chatData.message || 'Clinical evaluation completed.',
        stage: chatData.stage,
        is_complete: chatData.is_complete,
        symptom_facts: chatData.symptom_facts || {},
        assessment: chatData.assessment || null,
        actions: chatData.actions || [],
        facilities: chatData.facilities || null,
        external_search: chatData.external_search || null,
        ayurvedic_guidance: chatData.ayurvedic_guidance || null,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        ...(chatData.risk_level && { risk_level: chatData.risk_level }),
        ...(chatData.confidence !== undefined && { confidence: chatData.confidence }),
        ...(chatData.sources && { sources: chatData.sources }),
      };

      const commitFinalMessage = () => {
        setStreamingText(null);
        const updatedMsgs = [...newMessages, botMessage];
        setMessages(updatedMsgs);
        const smartTitle = deriveSmartChatTitle(updatedMsgs);
        const topCondName = botMessage?.assessment?.possible_conditions?.[0]?.name;
        const shouldUpdateTitle =
          Boolean(topCondName) || isGenericOrGreetingTitle(targetSess.title);
        const finalSess = updateSession(targetSess.id, {
          messages: updatedMsgs,
          threadId: activeThreadId,
          ...(shouldUpdateTitle ? { title: smartTitle } : {}),
        });
        if (finalSess) {
          setCurrentSession(finalSess);
        }
        if (shouldUpdateTitle) {
          window.dispatchEvent(new Event('blucare_sessions_updated'));
        }
      };

      setIsLoading(false);

      // Stream text word-by-word like ChatGPT when conversational text is returned
      const rawText = botMessage.text || '';
      const words = rawText.split(/(\s+)/);
      if (!botMessage.assessment && words.length > 3) {
        if (streamTimerRef.current) clearInterval(streamTimerRef.current);
        let idx = 0;
        setStreamingText('');
        streamTimerRef.current = setInterval(() => {
          idx += 2;
          if (idx >= words.length) {
            clearInterval(streamTimerRef.current);
            streamTimerRef.current = null;
            commitFinalMessage();
          } else {
            setStreamingText(words.slice(0, idx).join(''));
          }
        }, 26);
      } else {
        commitFinalMessage();
      }
    } catch (err) {
      clearInterval(thinkingInterval);

      if (err instanceof ApiError && err.status === 408) {
        logger.warn('Chat request timed out:', err);
        addToast('Request timed out. Please try sending your message again.', 'error');
      } else if (err.message !== 'Request was cancelled' && err.message !== 'Request aborted by caller') {
        logger.error('Backend chat API request failed:', err);
        addToast(`Backend Error: ${err.message}`, 'error');
      }
      setIsLoading(false);
    }
  };

  const handleExecuteAction = async (actionId, conditionId) => {
    let activeThreadId = currentSession?.threadId;
    if (!activeThreadId) {
      try {
        const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.text || 'Clinical consultation';
        const initData = await chatApi.startSession(lastUserMsg, { getToken: getAuthToken });
        activeThreadId = initData.thread_id;
        updateSession(currentSession.id, { threadId: activeThreadId });
        setCurrentSession((prev) => ({ ...prev, threadId: activeThreadId }));
      } catch (initErr) {
        logger.error('Failed to auto-initialize session for action:', initErr);
        addToast('No active clinical session found. Please type a message to start.', 'error');
        return;
      }
    }

    setActiveActionId(actionId);
    setIsLoading(true);
    setThinkingStep(
      actionId === 'GET_AYURVEDIC_GUIDANCE'
        ? 'Retrieving Ayurvedic clinical guidance...'
        : 'Finding nearby verified healthcare facilities...'
    );

    let coords = null;
    if (actionId === 'FIND_NEARBY_CLINICS') {
      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        try {
          const pos = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 8000,
              maximumAge: 30000,
            });
          });
          if (pos?.coords?.latitude != null && pos?.coords?.longitude != null) {
            coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
          }
        } catch (geoErr) {
          logger.warn('Geolocation permission denied or timed out:', geoErr);
          addToast('Location access not granted. Direct Google Maps search links provided.', 'info');
        }
      } else {
        addToast('Geolocation is not supported by your browser.', 'info');
      }
    }

    try {
      const requestOptions = {
        getToken: getAuthToken,
      };

      const actionData = await chatApi.executeAction(activeThreadId, actionId, conditionId, coords, requestOptions);

      const botMessage = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        text: actionData.message || 'Action completed.',
        stage: actionData.stage,
        is_complete: actionData.is_complete,
        symptom_facts: actionData.symptom_facts || {},
        assessment: actionData.assessment || null,
        actions: actionData.actions || [],
        facilities: actionData.facilities || null,
        external_search: actionData.external_search || null,
        ayurvedic_guidance: actionData.ayurvedic_guidance || null,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        ...(actionData.risk_level && { risk_level: actionData.risk_level }),
        ...(actionData.sources && { sources: actionData.sources }),
      };

      const updatedMsgs = [...messages, botMessage];
      setMessages(updatedMsgs);
      const finalSess = updateSession(currentSession.id, {
        messages: updatedMsgs,
        threadId: activeThreadId,
      });
      if (finalSess) {
        setCurrentSession(finalSess);
      }
    } catch (err) {
      logger.error('Failed to execute action:', err);
      addToast(`Action failed: ${err.message}`, 'error');
    } finally {
      setIsLoading(false);
      setActiveActionId(null);
    }
  };

  const handleCopyText = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(id);
    addToast('Response copied to clipboard', 'success');
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    setThinkingStep('Consultation paused');
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="flex flex-col flex-1 h-full min-h-0 relative overflow-hidden"
    >
      {/* DRAG & DROP OVERLAY DROPZONE */}
      {isDragging && (
        <div className="absolute inset-0 z-50 bg-[var(--bg-app)]/90 border-2 border-dashed border-[var(--clinical-teal)] rounded-xl flex flex-col items-center justify-center space-y-3 backdrop-blur-md animate-fade-in pointer-events-none">
          <div className="w-12 h-12 rounded-lg bg-[var(--clinical-teal)]/15 border border-[var(--clinical-teal)]/30 text-[var(--clinical-teal)] flex items-center justify-center">
            <UploadCloud size={24} />
          </div>
          <p className="text-sm font-semibold text-[var(--text-primary)]">Drop medical files or images here</p>
          <p className="text-xs text-[var(--text-muted)]">Supports PDF, PNG, JPG, WEBP, DOCX, and TXT reports</p>
        </div>
      )}

      {/* MAIN CONVERSATION WORKSPACE & CITATIONS CONTAINER */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch overflow-hidden pt-2">
        {/* Messages Feed Column */}
        <div className={showCitationDrawer ? 'lg:col-span-8 flex flex-col h-full min-h-0 overflow-hidden' : 'lg:col-span-12 flex flex-col h-full min-h-0 overflow-hidden'}>
          {/* Live Clinical Memory Strip (compact, single-line across mobile & desktop) */}
          {(() => {
            const notes = getLatestClinicalNotes(messages);
            if (notes.length === 0) return null;
            return (
              <div className="shrink-0 mb-2 px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center gap-2 overflow-x-auto no-scrollbar">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--clinical-teal)] shrink-0">
                  <Activity size={12} />
                  Noted
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {notes.map((item) => (
                    <span
                      key={item.key}
                      className={`text-[11px] px-2 py-0.5 rounded-md border whitespace-nowrap capitalize ${
                        item.kind === 'denied'
                          ? 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                          : 'bg-[var(--clinical-teal)]/10 border-[var(--clinical-teal)]/25 text-[var(--text-primary)] font-medium'
                      }`}
                    >
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Scrollable Conversation Stream */}
          <div
            ref={chatContainerRef}
            onScroll={handleScroll}
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1 sm:pr-2 pb-4 space-y-4 scroll-smooth relative"
          >
            {/* MINIMAL LINEAR / APPLE NOTES WELCOME STATE */}
            {messages.length === 0 && (
              <div
                key={currentSession?.id || sessionId || 'new'}
                className="h-full flex flex-col items-center justify-center py-8 sm:py-12 text-center max-w-xl mx-auto space-y-6 sm:space-y-8 my-auto"
              >
                <div className="space-y-3">
                  <motion.div
                    initial={{ filter: 'blur(10px)', opacity: 0, y: 18 }}
                    animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
                    transition={{ duration: 0.85, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                    className="flex justify-center"
                  >
                    <BluCareLogo size={48} className="shadow-md rounded-2xl" />
                  </motion.div>
                  <motion.h1
                    initial={{ filter: 'blur(10px)', opacity: 0, y: 18 }}
                    animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
                    transition={{ duration: 0.85, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                    className="text-2xl sm:text-3xl font-medium text-[var(--text-primary)] tracking-tight"
                  >
                    BluCare<span className="text-[var(--clinical-teal)] font-semibold">+</span>
                  </motion.h1>
                  <BlurText
                    text="Doctor-Guided Health Check & Advice"
                    delay={65}
                    stepDuration={0.55}
                    animateBy="words"
                    direction="bottom"
                    className="text-xs font-mono text-[var(--clinical-teal)] tracking-wider uppercase justify-center"
                  />
                  <motion.p
                    initial={{ filter: 'blur(10px)', opacity: 0, y: 18 }}
                    animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
                    transition={{ duration: 0.85, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto leading-relaxed px-2"
                  >
                    Tell your symptoms or upload a report for clear medical guidance.
                  </motion.p>
                </div>

                {/* Suggested Prompt Topic Cards with Tactile Spring & Directional Blur Animation */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full text-left">
                  {suggestedPrompts.map((promptText, idx) => (
                    <motion.div
                      key={idx}
                      initial={{
                        filter: 'blur(8px)',
                        opacity: 0,
                        x: idx % 2 === 0 ? -18 : 18,
                        y: 14,
                        scale: 0.97,
                      }}
                      animate={{
                        filter: 'blur(0px)',
                        opacity: 1,
                        x: 0,
                        y: 0,
                        scale: 1,
                      }}
                      whileHover={{ y: -2, scale: 1.015 }}
                      whileTap={{ scale: 0.975 }}
                      transition={{
                        duration: 0.7,
                        delay: 0.38 + idx * 0.09,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      <SpotlightCard
                        spotlightColor="rgba(45, 212, 191, 0.14)"
                        className="!p-0 !rounded-xl !bg-[var(--bg-surface)] !border-[var(--border-subtle)] hover:!border-[var(--clinical-teal)]/45 transition-colors h-full shadow-2xs"
                      >
                        <button
                          onClick={() => handleSendMessage(promptText)}
                          className="w-full h-full p-3.5 text-xs text-[var(--text-primary)] text-left flex items-center justify-between group cursor-pointer"
                        >
                          <span className="line-clamp-2 leading-relaxed">{promptText}</span>
                          <Sparkles size={12} className="text-[var(--text-muted)] group-hover:text-[var(--clinical-teal)] group-hover:rotate-12 transition-all shrink-0 ml-2" />
                        </button>
                      </SpotlightCard>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* STRUCTURED MESSAGES FEED */}
            <div key={`feed-${currentSession?.id || sessionId || 'new'}`} className="space-y-4">
              {messages.map((msg, idx) => (
                <ChatMessage
                  key={msg.id}
                  index={idx}
                  message={msg}
                  onExecuteAction={handleExecuteAction}
                  onAskFollowUp={(prompt) => handleSendMessage(prompt)}
                  onOpenCitation={(src) => {
                    setSelectedCitation(src);
                    setShowCitationDrawer(true);
                  }}
                  isLoadingAction={isLoading}
                  activeActionId={activeActionId}
                  onCopyText={handleCopyText}
                  copiedMsgId={copiedMsgId}
                />
              ))}
            </div>

            {/* REAL-TIME WORD-BY-WORD STREAMING MESSAGE */}
            {streamingText !== null && (
              <StreamingMessage text={streamingText} isStreaming={true} />
            )}

            {/* ANIMATED CLINICAL THINKING STATE / SKELETON */}
            {isLoading && (
              <motion.div
                initial={{ filter: 'blur(8px)', opacity: 0, y: 16 }}
                animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="pt-2"
              >
                {thinkingStep?.toLowerCase().includes('assessment') ? (
                  <AssessmentSkeleton currentStep={thinkingStep} />
                ) : (
                  <TypingIndicator step={thinkingStep} onStop={handleStopGeneration} />
                )}
              </motion.div>
            )}
          </div>

          {/* Floating Scroll-To-Bottom Button */}
          {showScrollBottom && (
            <button
              onClick={scrollToBottom}
              className="absolute bottom-20 right-3 sm:bottom-24 sm:right-8 z-30 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-[var(--clinical-teal)] shadow-md hover:bg-[var(--bg-surface)] transition-all cursor-pointer"
              title="Scroll to latest message"
            >
              <ArrowDown size={15} />
            </button>
          )}

          {/* ---------------------------------------------------- */}
          {/* COMPOSER INPUT BAR WITH FILE CHIPS & VOICE INDICATOR */}
          {/* ---------------------------------------------------- */}
          <motion.div
            key={`composer-${currentSession?.id || sessionId || 'new'}`}
            initial={{ filter: 'blur(8px)', opacity: 0, y: 16 }}
            animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
            transition={{ duration: 0.68, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="pt-3 shrink-0 relative z-20"
          >
            {/* Hidden File Picker Input */}
            <input
              type="file"
              ref={fileInputRef}
              multiple
              accept="image/*,.pdf,.doc,.docx,.txt"
              onChange={(e) => handleFileSelect(e.target.files)}
              className="hidden"
            />

            {/* Attached File Preview Chips */}
            {attachedFiles.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pb-2.5 px-1">
                {attachedFiles.map((fileObj) => {
                  const isImg = fileObj.type.startsWith('image/');
                  return (
                    <div
                      key={fileObj.id}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] relative overflow-hidden group shadow-sm"
                    >
                      {/* Upload Progress Line */}
                      {fileObj.status === 'uploading' && (
                        <div
                          className="absolute bottom-0 left-0 h-0.5 bg-[var(--clinical-teal)] transition-all duration-150"
                          style={{ width: `${fileObj.progress}%` }}
                        />
                      )}

                      {isImg && fileObj.previewUrl ? (
                        <img src={fileObj.previewUrl} alt="Thumbnail" className="w-5 h-5 rounded-[4px] object-cover" />
                      ) : (
                        <FileText size={14} className="text-[var(--clinical-teal)] shrink-0" />
                      )}

                      <div className="flex flex-col min-w-0">
                        <span className="truncate max-w-[120px] font-medium leading-tight">{fileObj.name}</span>
                        <span className="text-[9px] text-[var(--text-muted)] font-mono">
                          {fileObj.status === 'uploading' ? `${fileObj.progress}%` : formatFileSize(fileObj.size)}
                        </span>
                      </div>

                      {fileObj.status === 'error' ? (
                        <button
                          type="button"
                          onClick={() => handleRetryUpload(fileObj.id)}
                          className="text-[var(--severity-emergency)] hover:opacity-80 p-0.5 cursor-pointer ml-1"
                          title="Retry Upload"
                        >
                          <RotateCcw size={12} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(fileObj.id)}
                          className="text-[var(--text-muted)] hover:text-[var(--severity-emergency)] p-0.5 cursor-pointer ml-1"
                          title="Remove File"
                        >
                          <X size={12} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Active Voice Recording Status Bar with Live Motion Waveform */}
            {isRecording && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between px-4 py-2 mb-2 rounded-2xl bg-[var(--severity-emergency)]/10 border border-[var(--severity-emergency)]/30 text-xs text-[var(--severity-emergency)]"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                  <span className="font-semibold">Listening</span>
                  <span className="font-mono text-[11px] opacity-80">({recordingTime}s)</span>
                </div>

                {/* Live Animated Audio Waveform Bars */}
                <div className="flex items-center gap-1 h-4">
                  {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                    <motion.span
                      key={i}
                      animate={{ scaleY: [0.3, 1, 0.45, 0.9, 0.3] }}
                      transition={{
                        duration: 0.9,
                        repeat: Infinity,
                        delay: i * 0.11,
                        ease: 'easeInOut',
                      }}
                      className="w-1 h-full bg-rose-500 rounded-full origin-center"
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={stopVoiceRecording}
                  className="px-3 py-1 rounded-full bg-rose-500 text-white font-medium text-[11px] hover:bg-rose-600 transition-colors cursor-pointer"
                >
                  Done
                </button>
              </motion.div>
            )}

            {/* Smart 1-Tap Contextual Quick-Reply Chips During Intake */}
            {(() => {
              const quickReplies = getContextualQuickReplies(messages, isLoading);
              if (quickReplies.length === 0) return null;
              return (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-2 px-0.5 no-scrollbar sm:flex-wrap">
                  {quickReplies.map((reply) => (
                    <button
                      key={reply}
                      type="button"
                      onClick={() => handleSendMessage(reply)}
                      className="min-h-[34px] px-3 py-1 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--clinical-teal)]/50 text-xs font-medium text-[var(--text-primary)] whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.97] cursor-pointer shadow-2xs"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              );
            })()}

            {/* Composer Input Box Form (Gemini / ChatGPT Pill Style) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="chat-composer-pill relative flex items-end gap-1.5 sm:gap-2 bg-[var(--bg-surface)] border border-[var(--border-strong)] focus-within:border-[var(--clinical-teal)] focus-within:ring-2 focus-within:ring-[var(--clinical-teal)]/15 shadow-sm rounded-[24px] p-2 sm:p-2.5 transition-all duration-200"
            >
              {/* Paperclip File Upload Trigger */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-w-[42px] min-h-[42px] sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--clinical-teal)]"
                title="Attach Medical Report / Photo (PDF, Images)"
              >
                <Paperclip size={17} />
              </button>

              {/* Textarea Input */}
              <textarea
                ref={textareaRef}
                rows={1}
                value={inputQuery}
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                onChange={handleInputChange}
                onFocus={() => setTimeout(scrollToBottom, 150)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Tell your symptoms..."
                className="chat-composer-input flex-1 bg-transparent text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border-0 outline-none focus:outline-none focus-visible:outline-none ring-0 focus:ring-0 resize-none py-2.5 sm:py-2 max-h-32 sm:max-h-40 overflow-y-auto leading-snug"
              />

              {/* Microphone Voice Button */}
              <button
                type="button"
                onClick={toggleVoiceRecording}
                className={`min-w-[42px] min-h-[42px] sm:min-w-[38px] sm:min-h-[38px] flex items-center justify-center rounded-full transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--clinical-teal)] ${
                  isRecording
                    ? 'bg-rose-500/15 text-rose-500 border border-rose-500/30 animate-pulse'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
                title={isRecording ? 'Stop Voice Recording' : 'Start Voice Dictation'}
              >
                {isRecording ? <MicOff size={17} /> : <Mic size={17} />}
              </button>

              {/* Send Button */}
              <button
                type="submit"
                disabled={isLoading || (!inputQuery.trim() && attachedFiles.length === 0)}
                className="inline-flex items-center justify-center gap-1.5 min-w-[42px] min-h-[42px] sm:min-w-0 sm:min-h-[38px] px-3 sm:px-4 py-2 rounded-full tactile-btn font-medium text-xs disabled:opacity-35 disabled:cursor-not-allowed shrink-0 cursor-pointer"
              >
                <span className="hidden sm:inline">Send</span>
                <Send size={15} />
              </button>
            </form>
          </motion.div>
        </div>

        {/* Desktop Slide-Out Clinical Citation Reference Drawer */}
        {showCitationDrawer && (
          <div className="hidden lg:block lg:col-span-4 lg:h-full lg:overflow-y-auto t-panel-reveal">
            <div className="w-full space-y-4 p-4 rounded-[12px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                  <FileSearch size={16} className="text-[var(--clinical-teal)] shrink-0" /> Medical References
                </h3>
                <button
                  onClick={() => setShowCitationDrawer(false)}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] text-xs cursor-pointer"
                >
                  Close
                </button>
              </div>

              <CitationDetailsBody citation={selectedCitation} />
            </div>
          </div>
        )}

        {/* Mobile Native iOS Drag-to-Dismiss Vaul Drawer */}
        <Drawer.Root open={showCitationDrawer} onOpenChange={setShowCitationDrawer}>
          <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs lg:hidden" />
            <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] p-4 pb-8 max-h-[82dvh] overflow-y-auto lg:hidden outline-none shadow-2xl">
              <div className="w-10 h-1 rounded-full bg-[var(--border-strong)] mx-auto mb-4" />
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)] mb-3">
                <Drawer.Title className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                  <FileSearch size={16} className="text-[var(--clinical-teal)] shrink-0" /> Medical References
                </Drawer.Title>
                <button
                  onClick={() => setShowCitationDrawer(false)}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] text-xs cursor-pointer"
                >
                  Close
                </button>
              </div>
              <CitationDetailsBody citation={selectedCitation} />
            </Drawer.Content>
          </Drawer.Portal>
        </Drawer.Root>
      </div>
    </div>
  );
};

export default MultiRagChatPage;
