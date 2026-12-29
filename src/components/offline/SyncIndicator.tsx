import { formatTimeShort } from '@/lib/format';
import { useSync } from '@/lib/offline/SyncContext';
import { clsx } from 'clsx';
import { AlertCircle,RefreshCw,Wifi,WifiOff } from 'lucide-react';
import { useState } from 'react';

export default function SyncIndicator() {
  const { isOnline, isSyncing, pendingCount, lastSyncTime, syncNow } = useSync();
  const [popoverOpen, setPopoverOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setPopoverOpen((prev) => !prev)}
        className={clsx(
          'flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors duration-200 active:scale-95 shadow-sm',
          !isOnline
            ? 'bg-[#B45309]/10 border-[#B45309]/25 text-[#B45309]'
            : isSyncing
            ? 'bg-[#2563EB]/10 border-[#2563EB]/25 text-[#2563EB]'
            : pendingCount > 0
            ? 'bg-[#B45309]/10 border-[#B45309]/25 text-[#B45309]'
            : 'bg-white/80 border-white text-[#52525B] hover:bg-white'
        )}
        title={!isOnline ? 'Offline Mode' : isSyncing ? 'Syncing...' : pendingCount > 0 ? `${pendingCount} unsynced changes` : 'All synced'}
      >
        {!isOnline ? (
          <WifiOff className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
        ) : isSyncing ? (
          <RefreshCw className="w-3.5 h-3.5 text-[#2563EB] animate-spin shrink-0" />
        ) : pendingCount > 0 ? (
          <AlertCircle className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
        ) : (
          <Wifi className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
        )}

        <span className="hidden sm:inline">
          {!isOnline
            ? 'Offline'
            : isSyncing
            ? 'Syncing'
            : pendingCount > 0
            ? `${pendingCount} Unsynced`
            : 'Synced'}
        </span>
      </button>

      {popoverOpen && (
        <div className="absolute right-0 mt-2 w-64 glass-dropdown p-4 text-xs z-50 animate-scale-in origin-top-right space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-[#0A0A0A]">
              {isOnline ? <Wifi className="w-4 h-4 text-[#16A34A]" /> : <WifiOff className="w-4 h-4 text-[#B45309]" />}
              {isOnline ? 'Network Connected' : 'Offline Mode Active'}
            </div>
            {isOnline && (
              <button
                onClick={() => { syncNow(); setPopoverOpen(false); }}
                disabled={isSyncing}
                className="p-1.5 rounded-lg hover:bg-[#F5F7FB] text-[#52525B] hover:text-[#0A0A0A] transition"
                title="Sync Now"
              >
                <RefreshCw className={clsx('w-4 h-4', isSyncing && 'animate-spin')} />
              </button>
            )}
          </div>

          <p className="text-[#52525B] leading-relaxed">
            {!isOnline
              ? 'Changes you make will be saved to your device and automatically synced when connection is restored.'
              : pendingCount > 0
              ? `${pendingCount} change${pendingCount > 1 ? 's are' : ' is'} waiting to sync to server.`
              : 'All offline changes have been synchronized.'}
          </p>

          <div className="pt-2 border-t border-[#E4E4E7] flex items-center justify-between text-[#52525B]">
            <span>Last Sync:</span>
            <span className="font-mono text-[#0A0A0A] tabular-nums">{lastSyncTime ? formatTimeShort(lastSyncTime.toISOString()) : 'Never'}</span>
          </div>

          {isOnline && pendingCount > 0 && (
            <button
              onClick={() => { syncNow(); setPopoverOpen(false); }}
              disabled={isSyncing}
              className="w-full mt-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold py-2.5 transition-colors active:scale-[0.98]"
            >
              {isSyncing ? 'Syncing...' : 'Sync Now'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
