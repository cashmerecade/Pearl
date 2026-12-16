import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";

// Rendered into <body> so the sheet is never clipped or mis-positioned by a
// transformed ancestor (the page's rise animation), and so the blur overlay is
// removed with the sheet itself.
export default function Sheet({ open, onClose, title, description, children }) {
  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-[#262320]/25 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />
          <motion.div
            className="absolute inset-x-0 bottom-0 mx-auto max-h-[88vh] max-w-xl overflow-y-auto rounded-t-[28px] border-t border-white/80 bg-[#FBF8F3]/96 backdrop-blur-2xl shadow-[0_-24px_60px_-24px_rgba(64,52,40,0.4)]"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.45 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 600) onClose();
            }}
          >
            <div className="flex cursor-grab justify-center pb-1 pt-3 active:cursor-grabbing">
              <span className="h-1.5 w-10 rounded-full bg-[#D6C6D4]" />
            </div>
            <div className="px-6 pb-10 pt-2">
              {title ? (
                <h2 className="text-[21px] font-semibold tracking-[-0.03em] text-[#262320]">{title}</h2>
              ) : null}
              {description ? (
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#8A8378]">{description}</p>
              ) : null}
              <div className="mt-5">{children}</div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}