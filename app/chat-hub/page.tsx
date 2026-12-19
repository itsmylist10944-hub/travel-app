'use client';

import { AdvancedChatHub } from '@/components/chat/AdvancedChatHub';
import { DESTINATIONS } from '@/lib/destinations';

export default function ChatHubPage() {
  return <AdvancedChatHub destinations={DESTINATIONS} />;
}
