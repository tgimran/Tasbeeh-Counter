import React from 'react';
import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/usePWAInstall';

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-[#D8B66A]/45 bg-[#0B1F18]/95 px-4 py-2.5 text-xs font-medium text-[#F5F5F0] shadow-xl backdrop-blur-md lg:bottom-6"
    >
      <WifiOff className="h-4 w-4 text-[#D8B66A]" />
      <span className="whitespace-nowrap">Offline mode · Your counter stays ready locally</span>
    </div>
  );
};
