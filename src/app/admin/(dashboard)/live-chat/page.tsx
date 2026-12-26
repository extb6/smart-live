import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { saveLiveChatSettingsAction } from "@/app/actions/site";
import { AdminForm, CheckRow } from "@/components/admin/AdminForm";
import { PageHeader } from "@/components/ui/DashboardUI";

export const metadata = { title: "Admin · Live Chat Widget" };
export const dynamic = "force-dynamic";

export default async function AdminLiveChatPage() {
  await requireAdmin();
  const s = await getSettings();
  const provider = s.live_chat_provider || "smartsupp";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="User engagement"
        title="Live chat widget"
        description="Configure the live chat shown on public pages and the user dashboard. Paste any widget embed code (Tawk.to, Crisp, Smartsupp, Intercom, custom script) and it will appear instantly — never in the admin panel."
      />
      <section className="neon-card max-w-4xl p-5 sm:p-6">
        <AdminForm action={saveLiveChatSettingsAction} className="space-y-4">
          <CheckRow
            name="live_chat_enabled"
            label="Enable live chat widget"
            hint="Master switch for the widget across the frontend."
            checked={s.live_chat_enabled !== "false"}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="label">Provider</span>
              <select name="live_chat_provider" defaultValue={provider} className="input">
                <option value="smartsupp" className="bg-ink-900">Smartsupp (hosted key)</option>
                <option value="custom" className="bg-ink-900">Custom widget code</option>
                <option value="none" className="bg-ink-900">Disabled</option>
              </select>
            </label>
            <label className="block">
              <span className="label">Smartsupp key</span>
              <input name="live_chat_smartsupp_key" defaultValue={s.live_chat_smartsupp_key || ""} className="input font-mono text-xs" />
            </label>
          </div>
          <label className="block">
            <span className="label">Custom widget embed code</span>
            <textarea
              name="live_chat_widget_code"
              rows={9}
              defaultValue={s.live_chat_widget_code || ""}
              className="input min-h-[180px] py-3 font-mono text-[11px] leading-relaxed"
              placeholder={'<!-- Paste your full live chat script or iframe embed code here -->\n<script src="https://..." async></script>'}
            />
            <p className="mt-1.5 text-[11px] text-slate-500">
              Only shown when provider is set to “Custom widget code”. Inline scripts and external script tags are executed; HTML nodes are mounted above the mobile navigation bar. Max 40 KB.
            </p>
          </label>
          <div className="grid gap-2 sm:grid-cols-2">
            <CheckRow name="live_chat_show_public" label="Show on public frontend" checked={s.live_chat_show_public !== "false"} />
            <CheckRow name="live_chat_show_app" label="Show in user dashboard" checked={s.live_chat_show_app !== "false"} />
          </div>
        </AdminForm>
      </section>
    </div>
  );
}
