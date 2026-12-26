import { getSettings } from "./settings";

export type LiveChatConfig = {
  enabled: boolean;
  provider: "smartsupp" | "custom" | "none";
  smartsuppKey: string;
  widgetCode: string;
  showPublic: boolean;
  showApp: boolean;
};

export async function getLiveChatConfig(): Promise<LiveChatConfig> {
  const s = await getSettings();
  const provider = s.live_chat_provider === "custom" || s.live_chat_provider === "none"
    ? s.live_chat_provider
    : "smartsupp";
  return {
    enabled: s.live_chat_enabled !== "false" && provider !== "none",
    provider,
    smartsuppKey: s.live_chat_smartsupp_key || "a00ef1103359347c4d5dc5806dba49021896fae7",
    widgetCode: s.live_chat_widget_code || "",
    showPublic: s.live_chat_show_public !== "false",
    showApp: s.live_chat_show_app !== "false",
  };
}
