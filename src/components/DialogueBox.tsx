import React, { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { DialogueLine } from '../data/gameContent';
import { SpeakerPortraitSvg } from './ArtifactIcon';
import { soundEngine } from '../systems/audio';

interface DialogueBoxProps {
  lines: DialogueLine[];
  onFinish: () => void;
}

export const DialogueBox: React.FC<DialogueBoxProps> = ({
  lines,
  onFinish,
}) => {
  const [index, setIndex] = useState(0);
  const current = lines[index];

  useEffect(() => {
    setIndex(0);
  }, [lines]);

  if (!current) return null;

  const isLast = index >= lines.length - 1;

  const handleNext = () => {
    soundEngine.playClick();
    if (isLast) {
      onFinish();
    } else {
      setIndex((i) => i + 1);
    }
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 p-3 sm:p-6 pointer-events-auto">
      <div className="max-w-3xl mx-auto bg-[#071828]/95 backdrop-blur-md border border-sky-300/30 rounded-2xl p-4 sm:p-5 shadow-2xl">
        <div className="flex items-start gap-4">
          <SpeakerPortraitSvg portrait={current.portrait} />

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <span>{current.speaker}</span>
              <span aria-hidden="true" className="text-sky-400/60">·</span>
              <span className="font-mono-num text-sky-300/80">
                {index + 1}/{lines.length}
              </span>
            </div>

            <p className="mt-2 text-sm sm:text-base text-sky-50 leading-relaxed">
              {current.text}
            </p>

            {current.factHighlight && (
              <div className="mt-3 px-3.5 py-2.5 rounded-xl bg-teal-950/75 border border-teal-400/30 text-xs sm:text-sm text-teal-100 font-medium leading-relaxed">
                Fakta Sejarah: {current.factHighlight}
              </div>
            )}

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-[#051423] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{isLast ? 'Teruskan Pengembaraan' : 'Seterusnya'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
