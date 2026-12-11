import React from 'react';
import ReactMarkdown from 'react-markdown';
import { motion } from 'motion/react';
import { User, Stethoscope, Copy, Check, FileSearch } from 'lucide-react';
import AssessmentCard from './AssessmentCard';
import FacilityCardContainer from './FacilityCard';
import AyurvedicGuidanceCard, { parseAyurvedicFromText } from './AyurvedicGuidanceCard';
import ConditionComparisonCard, { parseComparisonFromText } from './ConditionComparisonCard';

const ChatMessage = ({
  message,
  onExecuteAction,
  onOpenCitation,
  onAskFollowUp,
  copiedMsgId,
  onCopyText,
  isLoadingAction = false,
  activeActionId = null,
  index = 0,
}) => {
  if (!message) return null;

  const isUser = message.role === 'user';
  const hasAssessment = Boolean(message.assessment);
  const hasFacilities = Boolean(
    (message.facilities && message.facilities.length > 0) ||
      (message.text && (
        message.text.includes('Verified Healthcare Clinics & Hospitals Near You') ||
        message.text.includes('Top 5 Nearest Healthcare Facilities') ||
        message.text.includes('Verified Facilities (Ranked Nearest First)') ||
        message.text.includes('Directions](https://www.google.com/maps/dir')
      ))
  );
  const parsedAyu = !hasAssessment && !hasFacilities && !message.ayurvedic_guidance
    ? parseAyurvedicFromText(message.text)
    : null;
  const hasAyurvedicGuidance = Boolean(message.ayurvedic_guidance || parsedAyu);
  const hasComparisonTable = Boolean(
    !isUser && !hasAssessment && !hasFacilities && !hasAyurvedicGuidance && parseComparisonFromText(message.text)
  );

  return (
    <motion.div
      initial={{ filter: 'blur(8px)', opacity: 0, y: 16 }}
      animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
      transition={{
        duration: 0.82,
        delay: Math.min(index * 0.055, 0.35),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`flex items-start gap-2.5 sm:gap-3 w-full ${
        isUser ? 'justify-end' : 'justify-start'
      }`}
    >
      {/* Bot Icon */}
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-[var(--clinical-teal)]/12 border border-[var(--clinical-teal)]/25 text-[var(--clinical-teal)] flex items-center justify-center shrink-0 mt-0.5">
          <Stethoscope size={14} />
        </div>
      )}

      {/* Content Container */}
      <div className="space-y-1.5 min-w-0 max-w-[88%] sm:max-w-[85%] md:max-w-[78%]">
        {/* Header Metadata */}
        <div
          className={`flex items-center gap-2 text-[11px] text-[var(--text-muted)] font-mono ${
            isUser ? 'justify-end' : 'justify-start'
          }`}
        >
          <span className="font-sans font-medium text-[var(--text-secondary)]">
            {isUser ? 'You' : 'BluCare Doctor'}
          </span>
          <span>·</span>
          <span>{message.timestamp}</span>
        </div>

        {/* Branch 1: Structured Clinical Assessment */}
        {hasAssessment ? (
          <AssessmentCard
            assessment={message.assessment}
            symptomFacts={message.symptom_facts}
            riskLevel={message.risk_level}
            timestamp={message.timestamp}
            actions={message.actions}
            onExecuteAction={onExecuteAction}
            onAskFollowUp={onAskFollowUp}
            onOpenCitation={onOpenCitation}
            isLoading={isLoadingAction}
            activeActionId={activeActionId}
            ayurvedicGuidance={message.ayurvedic_guidance}
          />
        ) : hasFacilities ? (
          /* Branch 2: Structured Nearby Facilities Container */
          <FacilityCardContainer
            facilities={message.facilities || []}
            externalSearch={message.external_search || {}}
            fallbackText={message.text}
          />
        ) : hasAyurvedicGuidance ? (
          /* Branch 3: Structured Complementary Ayurvedic Care Card */
          <AyurvedicGuidanceCard
            guidance={message.ayurvedic_guidance || parsedAyu}
            fallbackText={message.text}
            sources={message.sources}
            messageId={message.id}
            copiedMsgId={copiedMsgId}
            onCopyText={onCopyText}
            onOpenCitation={onOpenCitation}
            onAskFollowUp={onAskFollowUp}
          />
        ) : hasComparisonTable ? (
          /* Branch 4: Structured Side-by-Side Condition Comparison Card */
          <ConditionComparisonCard
            text={message.text}
            sources={message.sources}
            messageId={message.id}
            copiedMsgId={copiedMsgId}
            onCopyText={onCopyText}
            onOpenCitation={onOpenCitation}
          />
        ) : (
          /* Branch 5: Standard Conversational Bubble */
          <div
            className={`rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm leading-relaxed t-card-lift ${
              isUser
                ? 'bg-[var(--accent-primary)] text-white border border-[var(--accent-primary)] rounded-tr-xs shadow-xs'
                : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-tl-xs shadow-xs'
            }`}
          >
            <div className={`prose max-w-none text-sm leading-relaxed font-normal break-words overflow-x-auto ${isUser ? 'text-white prose-invert' : 'text-[var(--text-primary)]'}`}>
              <ReactMarkdown>{message.text}</ReactMarkdown>
            </div>

            {/* Bottom Actions for Bot: Copy text & Citation link */}
            {!isUser && (
              <div className="mt-2.5 pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                <div className="flex items-center gap-2">
                  {message.sources && message.sources.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onOpenCitation && onOpenCitation(message.sources[0])}
                      className="inline-flex items-center gap-1 text-[var(--clinical-teal)] font-medium hover:underline cursor-pointer"
                    >
                      <FileSearch size={11} />
                      <span>{message.sources.length} Verified Sources</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onCopyText && onCopyText(message.text, message.id)}
                  className="p-1 rounded hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                  title="Copy message"
                >
                  {copiedMsgId === message.id ? (
                    <Check size={12} className="text-[#38A169] t-badge-pop" />
                  ) : (
                    <Copy size={12} />
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* User Icon */}
      {isUser && (
        <div className="w-7 h-7 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-[var(--text-secondary)] flex items-center justify-center shrink-0 mt-0.5">
          <User size={14} />
        </div>
      )}
    </motion.div>
  );
};

export default ChatMessage;
