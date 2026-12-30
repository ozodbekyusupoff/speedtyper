"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useT } from "@/components/providers/I18nProvider";
import { api } from "@/lib/client/api";

/** Moderation button; only rendered for admins, and the API checks the right again. */
export function AdminButton({ action, id, name }: { action: "hide" | "ban" | "unban"; id: string; name: string }) {
  const t = useT();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const label = t(`admin.${action}`);
  return (
    <button
      type="button"
      disabled={busy}
      className="btn !px-3 !py-1 text-xs hover:!bg-error hover:!text-bg"
      aria-label={`${label}: ${name}`}
      onClick={async () => {
        if (!window.confirm(`${label}: ${name}?`)) return;
        setBusy(true);
        const res = await api("/api/admin", { body: { action, id } });
        setBusy(false);
        if (res.ok) router.refresh();
        else window.alert(t("admin.failed"));
      }}
    >
      {label}
    </button>
  );
}
