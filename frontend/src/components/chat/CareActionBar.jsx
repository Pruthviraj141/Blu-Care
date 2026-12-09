import React from 'react';
import { motion } from 'motion/react';
import { Leaf, Building2, Loader2, ArrowRight } from 'lucide-react';

const CareActionBar = ({
  actions = [],
  onExecuteAction,
  isLoading = false,
  activeActionId = null,
}) => {
  if (!actions || actions.length === 0) return null;

  const handleClick = (actionId, conditionId) => {
    if (isLoading) return;
    if (typeof onExecuteAction === 'function') {
      onExecuteAction(actionId, conditionId);
    }
  };

  return (
    <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
      <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
        Next Care Options
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {actions.map((act) => {
          const isAyu = act.id === 'GET_AYURVEDIC_GUIDANCE';
          const isCurrentLoading = isLoading && activeActionId === act.id;

          return (
            <motion.button
              key={act.id}
              type="button"
              disabled={isLoading}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleClick(act.id, act.condition_id)}
              className={`group inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                isAyu
                  ? 'bg-[var(--bg-subtle)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)] shadow-2xs'
                  : 'tactile-btn border-transparent shadow-xs'
              }`}
            >
              {isCurrentLoading ? (
                <Loader2 size={14} className="animate-spin shrink-0" />
              ) : isAyu ? (
                <Leaf size={14} className="shrink-0 text-[var(--clinical-teal)]" />
              ) : (
                <Building2 size={14} className="shrink-0 text-white" />
              )}
              <span>{act.label}</span>
              <ArrowRight
                size={12}
                className="opacity-60 group-hover:translate-x-0.5 transition-transform shrink-0"
              />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default CareActionBar;
