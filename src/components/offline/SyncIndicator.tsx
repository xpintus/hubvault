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
          'flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition duration-200 active:scale-95 backdrop-blur-md',
          !isOnline
            ? 'bg-[#FBBF24]/15 border-[#FBBF24]/40 text-[#FBBF24]'
            : isSyncing
            ? 'bg-[#22D3EE]/15 border-[#22D3EE]/40 text-[#22D3EE]'
            : pendingCount > 0
            ? 'bg-[#FBBF24]/15 border-[#FBBF24]/40 text-[#FBBF24]'
            : 'bg-white/[0.06] border-white/[0.14] text-[#C0B8E0] hover:bg-white/[0.1]'
        )}
        title={!isOnline ? 'Offline Mode' : isSyncing ? 'Syncing...' : pendingCount > 0 ? `${pendingCount} unsynced changes` : 'All synced'}
      >
        {!isOnline ? (
          <WifiOff className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
        ) : isSyncing ? (
          <RefreshCw className="w-3.5 h-3.5 text-[#22D3EE] animate-spin shrink-0" />
        ) : pendingCount > 0 ? (
          <AlertCircle className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
        ) : (
          <Wifi className="w-3.5 h-3.5 text-[#34D399] shrink-0" />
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
            <div className="flex items-center gap-2 font-bold text-[#F5F3FF]">
              {isOnline ? <Wifi className="w-4 h-4 text-[#34D399]" /> : <WifiOff className="w-4 h-4 text-[#FBBF24]" />}
              {isOnline ? 'Network Connected' : 'Offline Mode Active'}
            </div>
            {isOnline && (
              <button
                onClick={() => { syncNow(); setPopoverOpen(false); }}
                disabled={isSyncing}
                className="p-1 rounded-lg hover:bg-white/[0.1] text-[#C0B8E0] hover:text-[#F5F3FF] transition"
                title="Sync Now"
              >
                <RefreshCw className={clsx('w-4 h-4', isSyncing && 'animate-spin')} />
              </button>
            )}
          </div>

          <p className="text-[#C0B8E0] leading-relaxed">
            {!isOnline
              ? 'Changes you make will be saved to your device and automatically synced when connection is restored.'
              : pendingCount > 0
              ? `${pendingCount} change${pendingCount > 1 ? 's are' : ' is'} waiting to sync to server.`
              : 'All offline changes have been synchronized.'}
          </p>

          <div className="pt-2 border-t border-white/[0.1] flex items-center justify-between text-[#C0B8E0]">
            <span>Last Sync:</span>
            <span className="font-mono text-[#F5F3FF] tabular-nums">{lastSyncTime ? formatTimeShort(lastSyncTime.toISOString()) : 'Never'}</span>
          </div>

          {isOnline && pendingCount > 0 && (
            <button
              onClick={() => { syncNow(); setPopoverOpen(false); }}
              disabled={isSyncing}
              className="w-full mt-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] hover:brightness-110 text-[#170F35] font-semibold py-2 transition active:scale-[0.98]"
            >
              {isSyncing ? 'Syncing...' : 'Sync Now'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
