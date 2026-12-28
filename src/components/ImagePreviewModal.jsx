import { useEffect } from "react";
import { FaTimes } from "react-icons/fa";

export default function ImagePreviewModal({ image, onClose }) {
  useEffect(() => {
    if (!image) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [image, onClose]);

  if (!image || !image.src) return null;

  const highResSrc = image.src.includes("googleusercontent.com")
    ? image.src.replace(/=s\d+(-c)?$/, "=s800-c")
    : image.src;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-md w-full flex flex-col items-center"
      >
        <div className="w-full flex items-center justify-between mb-3 px-1">
          <p className="text-white font-bold text-sm truncate pr-4">
            {image.name || "Profile Photo"}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
            title="Close"
          >
            <FaTimes size={14} />
          </button>
        </div>

        <div className="w-72 h-72 sm:w-96 sm:h-96 rounded-2xl overflow-hidden bg-gray-900 shadow-2xl border border-white/15 flex items-center justify-center">
          <img
            src={highResSrc}
            alt={image.name || "Profile"}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>
      </div>
    </div>
  );
}
