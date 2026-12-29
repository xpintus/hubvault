import Modal from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { formatDateLong } from '@/lib/format';
import { useSync } from '@/lib/offline/SyncContext';
import { resolveConflict } from '@/lib/offline/syncEngine';
import { AlertTriangle,GitMerge,Server,Smartphone } from 'lucide-react';
import { useState } from 'react';

export default function ConflictResolver() {
  const { currentConflict, clearConflict } = useSync();
  const [resolving, setResolving] = useState(false);

  if (!currentConflict) return null;

  const { serverData, localData, queueItem: _queueItem } = currentConflict;

  const handleResolve = async (action: 'keep_local' | 'keep_server' | 'merge') => {
    setResolving(true);
    try {
      // Basic merge: prefer server data but keep local non-conflicting fields
      const mergedPayload = action === 'merge' ? { ...serverData, ...localData } : undefined;
      await resolveConflict(currentConflict, action, mergedPayload);
      clearConflict();
    } catch (e) {
      console.error("Conflict resolution failed", e);
    } finally {
      setResolving(false);
    }
  };

  return (
    <Modal open={true} onClose={() => {}} title="Sync Conflict Detected">
      <div className="space-y-4">
        <div className="bg-[#B45309]/10 border border-[#B45309]/25 text-[#B45309] p-3.5 rounded-xl flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold mb-1">Record was modified by someone else</p>
            <p className="text-[#0A0A0A]/80">The record you are trying to update has been changed on the server since you went offline. Please choose which version to keep.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="border border-[#E4E4E7] bg-white rounded-xl p-3.5">
            <div className="flex items-center gap-2 text-[#0A0A0A] font-semibold mb-2 border-b border-[#E4E4E7] pb-2">
              <Server className="w-4 h-4 text-[#2563EB]" />
              Server Version
            </div>
            <pre className="text-xs overflow-auto max-h-40 bg-[#F5F7FB] text-[#0A0A0A] p-2.5 rounded-lg">
              {JSON.stringify(serverData, null, 2)}
            </pre>
            <p className="text-xs text-[#52525B] mt-2">
              Updated: {serverData.updated_at ? formatDateLong(serverData.updated_at) : 'Unknown'}
            </p>
          </div>

          <div className="border border-[#E4E4E7] bg-white rounded-xl p-3.5">
            <div className="flex items-center gap-2 text-[#0A0A0A] font-semibold mb-2 border-b border-[#E4E4E7] pb-2">
              <Smartphone className="w-4 h-4 text-[#16A34A]" />
              Your Offline Version
            </div>
            <pre className="text-xs overflow-auto max-h-40 bg-[#F5F7FB] text-[#0A0A0A] p-2.5 rounded-lg">
              {JSON.stringify(localData, null, 2)}
            </pre>
            <p className="text-xs text-[#52525B] mt-2">
              Updated: {localData.updated_at ? formatDateLong(localData.updated_at) : 'Unknown'}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-4 border-t border-[#E4E4E7]">
          <Button
            variant="outline"
            onClick={() => handleResolve('keep_server')}
            disabled={resolving}
            className="justify-start"
          >
            <Server className="w-4 h-4 mr-2" />
            Keep Server Version (Discard my changes)
          </Button>
          <Button
            variant="outline"
            onClick={() => handleResolve('keep_local')}
            disabled={resolving}
            className="justify-start"
          >
            <Smartphone className="w-4 h-4 mr-2" />
            Keep My Version (Overwrite server)
          </Button>
          <Button
            variant="primary"
            onClick={() => handleResolve('merge')}
            disabled={resolving}
            className="justify-start"
          >
            <GitMerge className="w-4 h-4 mr-2" />
            Merge (Keep my changes, add missing server data)
          </Button>
        </div>
      </div>
    </Modal>
  );
}
