'use client';

import React, { useEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const noopSubscribe = () => () => {};

interface DrawerProps {
  /** Whether the drawer is open */
  isOpen: boolean;
  /** Called when the drawer should close (backdrop click, ArrowLeft, or Escape) */
  onClose: () => void;
  /** Main scrollable content */
  children: React.ReactNode;
  /** Optional drawer title shown in the header */
  title?: React.ReactNode;
  /** Optional subtitle / description shown below the title */
  description?: React.ReactNode;
  /**
   * Optional slot rendered after the ArrowLeft button in the header row.
   * Use for extra action buttons (e.g. Refresh, Settings).
   */
  headerActions?: React.ReactNode;
  /**
   * Optional sticky footer content (e.g. Cancel / Save buttons).
   * Rendered below the scrollable body.
   */
  footer?: React.ReactNode;
  /** Tailwind width class. Defaults to "md:w-[680px]" */
  width?: string;
}

/**
 * Reusable right-side drawer.
 *
 * Usage:
 * ```tsx
 * <Drawer
 *   isOpen={open}
 *   onClose={() => setOpen(false)}
 *   title="Media Library"
 *   description="Pick a file from your R2 bucket"
 *   headerActions={<RefreshButton />}
 *   footer={<><CancelBtn /><SelectBtn /></>}
 * >
 *   {content}
 * </Drawer>
 * ```
 */
export function Drawer({
  isOpen,
  onClose,
  children,
  title,
  description,
  headerActions,
  footer,
  width = 'md:w-[680px]',
}: DrawerProps) {
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-99"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            key="drawer-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={`fixed inset-y-0 right-0 w-full ${width} bg-white dark:bg-card shadow-2xl z-100 flex flex-col`}
          >
            {/* ── Header ── */}
            <div className="flex items-center gap-4 px-8 pt-8 pb-5 border-b border-slate-100 dark:border-border shrink-0">
              {/* Back / close button */}
              <button
                onClick={onClose}
                className="h-10 w-10 shrink-0 flex items-center justify-center border border-slate-200 dark:border-border rounded-full hover:bg-slate-50 dark:hover:bg-muted text-slate-600 dark:text-muted-foreground transition-colors"
                aria-label="Close drawer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>

              {/* Title + description */}
              {(title || description) && (
                <div className="flex-1 min-w-0">
                  {title && (
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-foreground leading-tight">
                      {title}
                    </h2>
                  )}
                  {description && (
                    <p className="text-xs text-slate-500 dark:text-muted-foreground mt-0.5 truncate">
                      {description}
                    </p>
                  )}
                </div>
              )}

              {/* Extra header actions slot */}
              {headerActions && (
                <div className="flex items-center gap-2 shrink-0">
                  {headerActions}
                </div>
              )}
            </div>

            {/* ── Scrollable body ── */}
            <div className="flex-1 overflow-y-auto">
              {children}
            </div>

            {/* ── Optional footer ── */}
            {footer && (
              <div className="px-8 py-5 border-t border-slate-100 dark:border-border shrink-0">
                {footer}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
