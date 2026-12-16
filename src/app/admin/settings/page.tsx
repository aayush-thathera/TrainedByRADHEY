import { SettingsEditor } from "@/components/admin/Editors";
import { PageHeader } from "@/components/dashboard/ui";
import { WHATSAPP_NUMBER } from "@/config/site";
import { getSettings } from "@/lib/data";

export default async function AdminSettings() {
  const settings = await getSettings();
  return (
    <>
      <PageHeader title="Site settings" subtitle={`WhatsApp fallback from environment: ${WHATSAPP_NUMBER}`} />
      <div className="border border-white/10 bg-coal p-6"><SettingsEditor settings={settings} /></div>
    </>
  );
}
