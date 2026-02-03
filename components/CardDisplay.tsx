
import React from 'react';
import { GameCard, Domain } from '../types';

interface CardDisplayProps {
  card: GameCard;
  onClick?: (card: GameCard) => void;
  disabled?: boolean;
  isEncrypted?: boolean;
  isFocused?: boolean;
  onFocus?: () => void;
}

const domainColors: Record<Domain, string> = {
  [Domain.Crisis]: 'border-red-500/50 text-red-100 bg-red-950/40 shadow-[0_0_15px_rgba(239,68,68,0.2)]',
  [Domain.Institutional]: 'border-blue-500/50 text-blue-100 bg-blue-950/40 shadow-[0_0_15px_rgba(59,130,246,0.2)]',
  [Domain.Economic]: 'border-emerald-500/50 text-emerald-100 bg-emerald-950/40 shadow-[0_0_15px_rgba(16,185,129,0.2)]',
  [Domain.Media]: 'border-purple-500/50 text-purple-100 bg-purple-950/40 shadow-[0_0_15px_rgba(168,85,247,0.2)]',
  [Domain.Symbolic]: 'border-amber-500/50 text-amber-100 bg-amber-950/40 shadow-[0_0_15px_rgba(245,158,11,0.2)]',
  [Domain.Friction]: 'border-zinc-500/50 text-zinc-100 bg-zinc-950/40 shadow-[0_0_15px_rgba(113,113,122,0.2)]',
};

export const CardDisplay: React.FC<CardDisplayProps> = ({ card, onClick, disabled, isEncrypted, isFocused, onFocus }) => {
  const [isFlipped, setIsFlipped] = React.useState(false);

  React.useEffect(() => {
    if (isFocused !== undefined && !isFocused) {
      setIsFlipped(false);
    }
  }, [isFocused]);

  const handleClick = () => {
    if (disabled) return;

    if (!isFlipped) {
      if (onFocus) onFocus();
      setIsFlipped(true);
    } else {
      // If already flipped (revealed), confirming proceeds to execute
      if (onClick) onClick(card);
    }
  };

  return (
    <div className={`relative w-full aspect-[2/3] perspective-1000 group ${disabled ? 'opacity-40 grayscale cursor-not-allowed' : 'cursor-pointer'}`} onClick={handleClick}>
      <div className={`relative w-full h-full transition-all duration-500 transformers-3d ${isFlipped ? 'rotate-y-180' : 'holo-sheen'}`}>

        {/* FRONT FACE (Encrypted/Obscured View) */}
        {!isFlipped && (
          /* We duplicate the styling for the faces. 
             Ideally we'd extract the card body, but for now we inline the faces.
             The 'Front' is the ENCRYPTED looking card that calls to be clicked. 
           */
          <div className={`
                absolute inset-0 w-full h-full backface-hidden rounded-lg border border-white/10 flex flex-col justify-between
                glass-panel glass-panel-hover
              `}>
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-10 flex items-center justify-center pointer-events-none rounded-lg">
              <div className="rotate-90 text-[10px] mono font-bold tracking-[1em] text-white/20 uppercase whitespace-nowrap text-glow">
                ENCRYPTED
              </div>
            </div>

            <div className="space-y-3 relative z-20">
              <div className="flex justify-between items-start">
                <div className="text-[9px] uppercase tracking-widest mono font-black opacity-80 text-zinc-500">
                  UNKNOWN DOMAIN
                </div>
                <div className="w-2 h-2 rounded-full bg-zinc-500 animate-pulse" />
              </div>

              <div className="text-base font-bold leading-tight uppercase mono tracking-tighter text-white">
                {card.name}
              </div>

              <div className="h-px w-full bg-white opacity-20 my-2" />

              <div className="space-y-2 opacity-30">
                <div className="h-2 w-full bg-zinc-500 rounded-full" />
                <div className="h-2 w-3/4 bg-zinc-500 rounded-full" />
                <div className="h-2 w-1/2 bg-zinc-500 rounded-full" />
              </div>
            </div>

            <div className="space-y-2 relative z-20">
              <div className="text-[9px] italic font-serif leading-tight blur-[2px] opacity-20 select-none text-zinc-400">
                REDACTED BY THE ARCHITECT
              </div>
            </div>
          </div>
        )}

        {/* BACK FACE (Revealed/Decrypted View) - This is what rotates into view */}
        <div className={`
          absolute inset-0 w-full h-full backface-hidden rounded-lg border p-5 flex flex-col justify-between rotate-y-180 backdrop-blur-md
          ${domainColors[card.domain] || 'border-zinc-700'}
        `}>
          <div className="space-y-3 relative z-20">
            <div className="flex justify-between items-start">
              <div className="text-[9px] uppercase tracking-widest mono font-black opacity-80">
                {card.domain}
              </div>
            </div>

            <div className="text-base font-bold leading-tight uppercase mono tracking-tighter">
              {card.name}
            </div>

            <div className="h-px w-full bg-current opacity-20 my-2" />

            <p className="text-[11px] opacity-90 leading-snug font-medium">
              {card.effectText}
            </p>
          </div>

          <div className="space-y-2 relative z-20">
            <div className="flex justify-between items-center text-[10px] mono border-b border-current/10 pb-1 mb-2">
              <span className="opacity-50 uppercase">Power Delta</span>
              <span className={card.powerChange >= 0 ? 'text-green-400' : 'text-red-400'}>
                {card.powerChange >= 0 ? '+' : ''}{card.powerChange}
              </span>
            </div>

            <div className="text-[9px] italic font-serif leading-tight opacity-60">
              {`"${card.satiricalPoint}"`}
            </div>

            <div className="mt-2 text-center">
              <div className="inline-block text-[8px] font-black tracking-[0.2em] uppercase text-white bg-white/10 px-2 py-1 rounded animate-pulse border border-white/20">
                &gt;&gt; LOCKED // CLICK TO EXECUTE &lt;&lt;
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
