"use client";

import { useRouter } from "next/navigation";
import Composer from "@/components/Composer";
import { useAuth } from "@/context/AuthContext";

/**
 * Home composer: asking Boxie opens the Boxie chat with that message.
 * A selling intent opens the sell flow ("Typing to sell") instead:
 * typed text goes through the chat (3a/4a) and then the photos step.
 * The Boxie chat is for accounts only (Lucas, 2026-12-10): a guest
 * asking Boxie goes to login first, and the message is kept in the
 * return trip so it is sent once they are back.
 */
const SELL_INTENT = /\b(sell|vender|sideboard|desk|chair|table|bed|sofa|armchair|furniture|m[óo]vel)\b/i;

export default function HomeComposer() {
  const router = useRouter();
  const { loading, user } = useAuth();
  return (
    <Composer
      fullWidth
      onSend={(text) => {
        const encoded = encodeURIComponent(text);
        if (SELL_INTENT.test(text)) {
          router.push(`/publicar?say=${encoded}`);
          return;
        }
        const boxieUrl = `/boxie?say=${encoded}`;
        router.push(
          !loading && !user
            ? `/login?returnTo=${encodeURIComponent(boxieUrl)}`
            : boxieUrl,
        );
      }}
    />
  );
}
