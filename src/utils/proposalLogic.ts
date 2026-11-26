export interface LoveReason {
  id: string;
  title: string;
  note: string;
  accent: string;
}

export interface StarMessage {
  id: string;
  name: string;
  xPercent: number;
  yPercent: number;
  size: number;
  message: string;
}

export interface ProposalConfig {
  recipientName: string;
  senderName: string;
  headline: string;
  messageTitle: string;
  paragraphs: string[];
  reasons: LoveReason[];
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Position {
  x: number;
  y: number;
}

export interface ComputeNoPositionParams {
  stageWidth: number;
  stageHeight: number;
  buttonWidth: number;
  buttonHeight: number;
  currentX: number | null;
  currentY: number | null;
  yesRect: Rect | null;
  padding?: number;
  minDistance?: number;
  rng?: () => number;
}

export type TeddyMood = 'hopeful' | 'nervous' | 'sad' | 'crying' | 'celebrating' | 'hugging';

export interface LoveMeterState {
  message: string;
  brokenScale: boolean;
  errorTitle: string | null;
  errorSubtitle: string | null;
}

export const GREETING_LETTER_PARAGRAPHS: string[] = [
  'Raya,',
  'I don’t think you realize how much happiness the smallest things about you bring me.',
  'Your smile, your eyes, your laughter, the way you speak, your little quirks and the way you carry yourself... there is something about you that makes even ordinary moments feel special.',
  'I love the little details. The random conversations, the thought of spending time together, holding your hand or simply sitting beside you.',
  'I don’t expect you to be perfect. I want you to feel comfortable being yourself, with all your imperfections, dreams and individuality. I never want you to feel that you need to change who you are to be appreciated.',
  'I respect your choices, your happiness and the person you are. I don’t know what tomorrow holds or what place I’ll have in your life, but I know that my feelings today are genuine.',
  'You make me smile in ways you probably don’t even realize. And if there is one thing I want you to remember, it’s this:',
  'You are special, Raya. Not because you have to be perfect, but simply because you are YOU.',
];

export const ADORED_QUALITIES: LoveReason[] = [
  {
    id: 'q-1',
    title: 'Your beautiful smile',
    note: 'The moment your smile appears, every quiet worry in my day melts away instantly.',
    accent: '#FBE7EF',
  },
  {
    id: 'q-2',
    title: 'Your eyes',
    note: 'They hold so much warmth and honesty—I could get lost in them during any conversation.',
    accent: '#EAE3F8',
  },
  {
    id: 'q-3',
    title: 'Your laughter',
    note: 'My favorite sound in this entire little universe, especially when it catches you off guard.',
    accent: '#FDECE2',
  },
  {
    id: 'q-4',
    title: 'The way you speak',
    note: 'Even the simplest stories sound captivating when they come in your voice.',
    accent: '#FBE7EF',
  },
  {
    id: 'q-5',
    title: 'Your innocence',
    note: 'That soft, genuine purity in how you care and react—please never lose it.',
    accent: '#EAE3F8',
  },
  {
    id: 'q-6',
    title: 'Your little quirks',
    note: 'Those tiny habits that make you unmistakably Raya—they are effortlessly endearing.',
    accent: '#FDECE2',
  },
  {
    id: 'q-7',
    title: 'Your charm',
    note: 'You brighten a room without ever trying to be the center of attention.',
    accent: '#FBE7EF',
  },
  {
    id: 'q-8',
    title: 'The way you carry yourself',
    note: 'Graceful, real, and grounded—I admire who you are every single day.',
    accent: '#EAE3F8',
  },
  {
    id: 'q-9',
    title: 'The little things you tell me',
    note: 'Every random thought or small update you share stays remembered in my heart.',
    accent: '#FDECE2',
  },
  {
    id: 'q-10',
    title: 'The happiness you bring into ordinary moments',
    note: 'Simply sitting beside you turns an ordinary afternoon into a memory I treasure.',
    accent: '#FBE7EF',
  },
];

export const STAR_UNIVERSE_MESSAGES: StarMessage[] = [
  {
    id: 'star-1',
    name: 'North Star',
    xPercent: 16,
    yPercent: 24,
    size: 20,
    message: 'Some people make ordinary days feel extraordinary.',
  },
  {
    id: 'star-2',
    name: 'Rose Nebula',
    xPercent: 34,
    yPercent: 18,
    size: 16,
    message: 'Your smile is one of my favourite things.',
  },
  {
    id: 'star-3',
    name: 'Lavender Spark',
    xPercent: 52,
    yPercent: 28,
    size: 22,
    message: 'I love the little details that make you YOU.',
  },
  {
    id: 'star-4',
    name: 'Golden Comets',
    xPercent: 72,
    yPercent: 19,
    size: 18,
    message: 'Even random conversations with you can become my favourite moments.',
  },
  {
    id: 'star-5',
    name: 'Evening Glow',
    xPercent: 86,
    yPercent: 36,
    size: 17,
    message: 'Sometimes, just the thought of seeing you makes me smile.',
  },
  {
    id: 'star-6',
    name: 'Warm Heartbeat',
    xPercent: 23,
    yPercent: 58,
    size: 19,
    message: "You're someone I genuinely want to see happy.",
  },
  {
    id: 'star-7',
    name: 'Quiet Moonbeam',
    xPercent: 45,
    yPercent: 64,
    size: 16,
    message: 'I miss you whenever the weather looks beautiful outside.',
  },
  {
    id: 'star-8',
    name: 'Rose-Gold Wish',
    xPercent: 66,
    yPercent: 55,
    size: 21,
    message: 'You never have to pretend or be perfect around me, sweetheart.',
  },
  {
    id: 'star-9',
    name: 'Vizzy’s Promise',
    xPercent: 81,
    yPercent: 72,
    size: 18,
    message: 'No matter what tomorrow holds, my care for you today is completely real.',
  },
];

export const DEFAULT_PROPOSAL_CONFIG: ProposalConfig = {
  recipientName: 'Raya',
  senderName: 'Vizzy',
  headline: 'You just made my little universe a whole lot brighter.',
  messageTitle: 'To My Sweetheart, Raya ❤️',
  paragraphs: GREETING_LETTER_PARAGRAPHS,
  reasons: ADORED_QUALITIES,
};

export function getPleaMessage(noCount: number, recipientName = 'Raya'): string {
  if (noCount <= 0) {
    return `Take your time, ${recipientName}—Teddy is holding this heart just for you.`;
  }
  if (noCount === 1) {
    return 'Hehe, try again, sweetheart!';
  }
  if (noCount === 2) {
    return `Are you really sure, ${recipientName}? 🥺`;
  }
  if (noCount === 3) {
    return "DON'T DO IT BABE! 😭";
  }
  if (noCount === 4) {
    return "You're making this difficult for me!";
  }
  if (noCount === 5) {
    return 'BABEEEE... PLEASE! ❤️';
  }
  if (noCount === 6) {
    return "6 TIMES?! DON'T DO IT BABE! 😭";
  }
  if (noCount === 7) {
    return "Sweetheart, you're going to get tired before I do!";
  }
  if (noCount === 8) {
    return `${recipientName}, my heart can't handle this!`;
  }
  if (noCount % 3 === 0) {
    return `${noCount} TIMES?! BABE, WHAT ARE YOU DOING TO ME?! 😭`;
  }
  if (noCount % 2 === 1) {
    return "Sweetheart, you're going to get tired before I do!";
  }
  return `${recipientName}, my heart can't handle this!`;
}

export function getNoButtonLabel(noCount: number): string {
  if (noCount <= 0) {
    return 'NO 🙈';
  }
  if (noCount % 3 === 0) {
    return "😭 DON'T!";
  }
  if (noCount === 5) {
    return 'Babe.. Please';
  }
  if (noCount > 6) {
    return 'Still no? 🥺';
  }
  if (noCount === 1) {
    return 'Try again!';
  }
  if (noCount === 2) {
    return 'Sure? 🥺';
  }
  return 'Not so fast!';
}

export function getTeddyMoodFromNoCount(noCount: number): TeddyMood {
  if (noCount <= 0) return 'hopeful';
  if (noCount % 3 === 0) return 'crying';
  if (noCount >= 4) return 'sad';
  return 'nervous';
}

export function isCryStormMilestone(noCount: number): boolean {
  return noCount > 0 && noCount % 3 === 0;
}

export function getYesScale(noCount: number): number {
  if (noCount <= 0) return 1;
  return Math.min(1 + noCount * 0.04, 1.24);
}

export function getNoScale(noCount: number): number {
  if (noCount <= 0) return 1;
  return Math.max(1 - noCount * 0.025, 0.84);
}

export function getLoveMeterState(value: number): LoveMeterState {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  if (clamped >= 100) {
    return {
      message: "You haven't even scratched the surface!",
      brokenScale: true,
      errorTitle: 'ERROR 404: LOVE LIMIT NOT FOUND.',
      errorSubtitle: 'My love for you is more than you can measure, sweetheart. ❤️',
    };
  }
  if (clamped >= 75) {
    return {
      message: "Now you're understanding!",
      brokenScale: false,
      errorTitle: null,
      errorSubtitle: null,
    };
  }
  if (clamped >= 50) {
    return {
      message: 'Getting warmer!',
      brokenScale: false,
      errorTitle: null,
      errorSubtitle: null,
    };
  }
  if (clamped >= 25) {
    return {
      message: 'A little more than that!',
      brokenScale: false,
      errorTitle: null,
      errorSubtitle: null,
    };
  }
  return {
    message: 'Excuse me?! 😂',
    brokenScale: false,
    errorTitle: null,
    errorSubtitle: null,
  };
}

export function rectsOverlap(a: Rect, b: Rect, gap = 0): boolean {
  return !(
    a.x + a.width + gap <= b.x ||
    b.x + b.width + gap <= a.x ||
    a.y + a.height + gap <= b.y ||
    b.y + b.height + gap <= a.y
  );
}

export function computeNextNoPosition({
  stageWidth,
  stageHeight,
  buttonWidth,
  buttonHeight,
  currentX,
  currentY,
  yesRect,
  padding = 12,
  minDistance = 64,
  rng = Math.random,
}: ComputeNoPositionParams): Position {
  const minX = padding;
  const minY = padding;
  const maxX = Math.max(minX, stageWidth - buttonWidth - padding);
  const maxY = Math.max(minY, stageHeight - buttonHeight - padding);

  const rangeX = Math.max(0, maxX - minX);
  const rangeY = Math.max(0, maxY - minY);
  const safeGap = 14;

  const isFarEnough = (x: number, y: number): boolean => {
    if (currentX === null || currentY === null) {
      return true;
    }
    return Math.hypot(x - currentX, y - currentY) >= minDistance;
  };

  const isClearOfYes = (x: number, y: number): boolean => {
    if (!yesRect) {
      return true;
    }
    return !rectsOverlap({ x, y, width: buttonWidth, height: buttonHeight }, yesRect, safeGap);
  };

  for (let i = 0; i < 48; i += 1) {
    const x = Math.round(minX + rng() * rangeX);
    const y = Math.round(minY + rng() * rangeY);
    if (isClearOfYes(x, y) && isFarEnough(x, y)) {
      return { x, y };
    }
  }

  const cols = 5;
  const rows = 5;
  let bestPos: Position = { x: minX, y: minY };
  let bestScore = -1;

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const x = Math.round(minX + (rangeX * c) / (cols - 1));
      const y = Math.round(minY + (rangeY * r) / (rows - 1));
      if (!isClearOfYes(x, y)) {
        continue;
      }
      const dist =
        currentX !== null && currentY !== null
          ? Math.hypot(x - currentX, y - currentY)
          : 999;
      if (dist > bestScore) {
        bestScore = dist;
        bestPos = { x, y };
      }
    }
  }

  return bestPos;
}

export function getNextReasonIndex(currentIndex: number, total: number): number {
  if (total <= 0) return 0;
  return (currentIndex + 1) % total;
}

export function getPrevReasonIndex(currentIndex: number, total: number): number {
  if (total <= 0) return 0;
  return (currentIndex - 1 + total) % total;
}

export function parseShareParams(search: string): Partial<ProposalConfig> {
  const params = new URLSearchParams(search);
  const result: Partial<ProposalConfig> = {};

  const to = params.get('to')?.trim();
  const from = params.get('from')?.trim();
  const msg = params.get('msg')?.trim();

  if (to) {
    result.recipientName = to.slice(0, 48);
  }
  if (from) {
    result.senderName = from.slice(0, 48);
  }
  if (msg) {
    result.paragraphs = msg
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
  }

  return result;
}

export function buildShareUrl(
  origin: string,
  pathname: string,
  config: Pick<ProposalConfig, 'recipientName' | 'senderName' | 'paragraphs'>,
): string {
  const params = new URLSearchParams();
  if (config.recipientName.trim() && config.recipientName !== DEFAULT_PROPOSAL_CONFIG.recipientName) {
    params.set('to', config.recipientName.trim());
  }
  if (config.senderName.trim() && config.senderName !== DEFAULT_PROPOSAL_CONFIG.senderName) {
    params.set('from', config.senderName.trim());
  }

  const joined = config.paragraphs.join('\n\n').trim();
  const defaultJoined = DEFAULT_PROPOSAL_CONFIG.paragraphs.join('\n\n').trim();
  if (joined && joined !== defaultJoined) {
    params.set('msg', joined.slice(0, 1800));
  }

  const query = params.toString();
  return query ? `${origin}${pathname}?${query}` : `${origin}${pathname}`;
}
