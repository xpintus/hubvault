import { useToast } from '@/components/ui/Toast';
import { Button, Card, Input, Spinner } from '@/components/ui/primitives';
import { useAuth } from '@/lib/auth';
import { confirm } from '@/lib/confirm';
import { db } from '@/lib/offline/db';
import { useSettings } from '@/lib/settings';
import { supabase } from '@/lib/supabase';
import { CheckCircle2, Megaphone, Save, Settings as SettingsIcon, Smartphone, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function SettingsPage() {
  const { profile } = useAuth();
  const { settings, loading, refresh } = useSettings();
  const toast = useToast();

  const [adsenseClient, setAdsenseClient] = useState('');
  const [adsenseEnabled, setAdsenseEnabled] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading) {
      setAdsenseClient(settings.adsense_client || '');
      setAdsenseEnabled(settings.adsense_enabled);
    }
  }, [loading, settings]);

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase
      .from('app_settings')
      .update({
        adsense_client: adsenseClient.trim() || null,
        adsense_enabled: adsenseEnabled,
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1);
    setSaving(false);
    if (error) {
      toast.error(error.message || 'Failed to save settings');
      return;
    }
    toast.success('Settings updated successfully');
    refresh();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  const handleClearOfflineData = async () => {
    const ok = await confirm({
      title: 'Clear Offline Data?',
      message: 'This will delete all locally cached data and pending sync operations on this device. You will need to reconnect to the internet to reload your data. Unsynced changes will be permanently lost.',
      confirmLabel: 'Clear Data',
      danger: true,
    });
    if (!ok) return;

    try {
      await db.clearUserOfflineData();
      toast.success('Offline data cleared successfully');
      setTimeout(() => window.location.reload(), 1000);
    } catch (e) {
      console.error(e);
      toast.error('Failed to clear offline data');
    }
  };

  if (profile?.role !== 'super_admin') {
    return (
      <div className="max-w-xl mx-auto space-y-5 p-6">
        <Card className="p-6 border-red-200 dark:border-red-900/30 bg-red-50/30 dark:bg-red-900/10">
          <div className="flex items-center gap-2.5 mb-2">
            <Smartphone className="h-5 w-5 text-red-600 dark:text-red-500" />
            <h2 className="text-base font-bold text-red-900 dark:text-red-400">Offline Data</h2>
          </div>
          <p className="text-sm text-red-700/80 dark:text-red-400/80 mb-4 leading-relaxed">
            If you are experiencing issues with the app, you can clear the locally cached offline data from this device.
            <strong> Warning: Any unsynced offline changes will be lost.</strong>
          </p>
          <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900/50 dark:hover:bg-red-900/30 dark:text-red-400" onClick={handleClearOfflineData} icon={<Trash2 className="h-4 w-4" />}>
            Clear Offline Data
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-gradient-to-br from-brand-600 to-brand-400 p-2.5 text-white shadow-glow">
          <SettingsIcon className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">Application Settings</h1>
          <p className="text-sm text-neutral-500">HubVault is 100% free — no subscription or payment settings are required.</p>
        </div>
      </div>

      <Card className="p-5 bg-emerald-500/10 border-emerald-500/30">
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
            Free Platform Mode Active: All subscription plans, license keys, and hub-add charges are disabled.
          </p>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <Megaphone className="h-5 w-5 text-brand-600" />
          <h2 className="text-base font-bold text-neutral-800 dark:text-neutral-200">Google AdSense</h2>
        </div>
        <div className="space-y-4">
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={adsenseEnabled}
              onChange={(e) => setAdsenseEnabled(e.target.checked)}
              className="h-4 w-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-600/30"
            />
            <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Enable Google AdSense ads</span>
          </label>
          <Input
            label="AdSense Publisher ID (ca-pub-XXXX)"
            name="adsenseClient"
            value={adsenseClient}
            onChange={(e) => setAdsenseClient(e.target.value)}
            placeholder="ca-pub-1234567890123456"
            hint="Find this in your AdSense account. Leave empty to disable all ads."
          />
          {!adsenseEnabled && (
            <p className="text-xs text-neutral-400">Ads are currently hidden on all pages. Enable and enter your publisher ID to show them.</p>
          )}
        </div>
        <div className="mt-6 flex justify-end">
          <Button onClick={handleSave} loading={saving} icon={saving ? undefined : <Save className="h-4 w-4" />}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </Card>

      <Card className="p-6 border-red-200 dark:border-red-900/30 bg-red-50/30 dark:bg-red-900/10">
        <div className="flex items-center gap-2.5 mb-2">
          <Smartphone className="h-5 w-5 text-red-600 dark:text-red-500" />
          <h2 className="text-base font-bold text-red-900 dark:text-red-400">Offline Data</h2>
        </div>
        <p className="text-sm text-red-700/80 dark:text-red-400/80 mb-4 leading-relaxed max-w-3xl">
          If you are experiencing issues with the app, you can clear the locally cached offline data from this device.
          <strong> Warning: Any unsynced offline changes will be lost.</strong>
        </p>
        <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900/50 dark:hover:bg-red-900/30 dark:text-red-400" onClick={handleClearOfflineData} icon={<Trash2 className="h-4 w-4" />}>
          Clear Offline Data
        </Button>
      </Card>
    </div>
  );
}
