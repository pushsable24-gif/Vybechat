import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BellOff,
  Bot,
  Camera,
  Check,
  CheckCheck,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Info,
  Lock,
  MapPin,
  Mic,
  MoreVertical,
  Music,
  Paperclip,
  Pause,
  Phone,
  PhoneOff,
  Pin,
  PinOff,
  Play,
  Plus,
  Reply,
  Search,
  Send,
  ShieldCheck,
  Smile,
  Sparkles,
  SquarePen,
  Trash2,
  Users,
  Video,
  X,
} from 'lucide-react';
import { ChatThread } from '../data/vybeData';
import { VybeBubbleMascot } from './VybeLogo';

interface ChatViewProps {
  threads: ChatThread[];
  onSendMessage: (threadId: string, text: string) => void;
  onOpenCamera: () => void;
}

type ChatFilter = 'All' | 'Pinned' | 'Unread' | 'Groups';

interface RichMessage {
  id: string;
  sender: 'them' | 'me';
  senderName?: string;
  text: string;
  time: string;
  status?: 'sent' | 'delivered' | 'read';
  attachment?: {
    type: 'photo' | 'video';
    url: string;
    label: string;
  };
  voiceNote?: {
    duration: string;
    bars: number[];
  };
  replyTo?: {
    id: string;
    senderName: string;
    text: string;
  };
  reactions?: string[];
}

interface RichThread {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread: number;
  online: boolean;
  isPinned: boolean;
  isGroup: boolean;
  isMuted?: boolean;
  isStarred?: boolean;
  isAI?: boolean;
  lastMessageType?: 'text' | 'photo' | 'read';
  members?: string[];
  messages: RichMessage[];
}

interface NoteItem {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  text: string;
  song?: string;
  mood?: string;
  postedLabel: string;
  createdAt: number;
  expiresAt: number;
  online: boolean;
  replies: { id: string; author: string; text: string; time: string }[];
}

interface FriendLocation {
  id: string;
  name: string;
  avatar: string;
  area: string;
  updatedAgo: string;
  optedIn: boolean;
  statusNote: string;
}

const NOTE_TTL_MS = 24 * 60 * 60 * 1000;

const SAMPLE_MEDIA_GALLERY = [
  { type: 'photo' as const, url: '/images/campus-vibes.jpg', label: 'Campus Quad Dusk' },
  { type: 'photo' as const, url: '/images/college-fest.jpg', label: 'Fest Main Stage' },
  { type: 'photo' as const, url: '/images/roadtrip-reels.jpg', label: 'Sahyadri Valley' },
  { type: 'video' as const, url: '/images/pune-food.jpg', label: 'FC Road Clip (0:14)' },
];

const INITIAL_PEOPLE_DIRECTORY = [
  { id: 'dir-meera', name: 'Meera Kapoor', handle: '@meera.dusk', avatar: '/images/story-meera.jpg', online: true },
  { id: 'dir-rohan', name: 'Rohan Kulkarni', handle: '@rohan.sk8', avatar: '/images/editorial-skate.jpg', online: false },
  { id: 'dir-ananya', name: 'Ananya Deshmukh', handle: '@ananya.film', avatar: '/images/story-keya.jpg', online: true },
  { id: 'dir-kabir', name: 'Kabir Mehta', handle: '@kabir.35mm', avatar: '/images/story-kirti.jpg', online: true },
];

const buildInitialThreads = (): RichThread[] => [
  {
    id: 'chat-kirti',
    name: 'Kirti',
    avatar: '/images/story-kirti.jpg',
    lastMessage: 'Send me the notes bro',
    time: '10:24 PM',
    unread: 1,
    online: true,
    isPinned: true,
    isGroup: false,
    isStarred: true,
    messages: [
      { id: 'k1', sender: 'them', text: 'Did you wrap up the distributed systems slides?', time: '10:18 PM' },
      { id: 'k2', sender: 'me', text: 'Almost! Just exporting the final architecture diagram.', time: '10:21 PM', status: 'read' },
      { id: 'k3', sender: 'them', text: 'Send me the notes bro', time: '10:24 PM' },
    ],
  },
  {
    id: 'chat-keya',
    name: 'Keya',
    avatar: '/images/story-keya.jpg',
    lastMessage: 'Are you coming tomorrow?',
    time: '9:52 PM',
    unread: 0,
    online: true,
    isPinned: true,
    isGroup: false,
    messages: [
      { id: 'ke1', sender: 'them', text: 'Golden hour photo walk starts at North Quad at 5:30.', time: '9:46 PM' },
      { id: 'ke2', sender: 'me', text: 'Packing the 35mm lens tonight!', time: '9:49 PM', status: 'read', reactions: ['✨'] },
      { id: 'ke3', sender: 'them', text: 'Are you coming tomorrow?', time: '9:52 PM' },
    ],
  },
  {
    id: 'chat-aarav',
    name: 'Aarav',
    avatar: '/images/story-aarav.jpg',
    lastMessage: 'That was insane!',
    time: '8:17 PM',
    unread: 3,
    online: false,
    isPinned: false,
    isGroup: false,
    lastMessageType: 'read',
    messages: [
      {
        id: 'aa1',
        sender: 'me',
        text: 'Check out the valley turn shot from Sahyadri!',
        time: '8:05 PM',
        status: 'read',
        attachment: { type: 'photo', url: '/images/roadtrip-reels.jpg', label: 'Sahyadri Valley' },
      },
      { id: 'aa2', sender: 'them', text: 'Wait the colour grade looks straight out of cinema', time: '8:15 PM' },
      { id: 'aa3', sender: 'them', text: 'That was insane!', time: '8:17 PM' },
    ],
  },
  {
    id: 'chat-mitwpu',
    name: 'MIT-WPU Buddies',
    avatar: '/images/campus-vibes.jpg',
    lastMessage: 'Vedant: PPT updated',
    time: '6:03 PM',
    unread: 0,
    online: true,
    isPinned: false,
    isGroup: true,
    isMuted: true,
    members: ['Pushkar', 'Vedant', 'Kirti', 'Keya', 'Rohan'],
    messages: [
      { id: 'mw1', sender: 'them', senderName: 'Kirti', text: 'Meet near the dome steps after the 4 PM lab?', time: '5:48 PM' },
      { id: 'mw2', sender: 'me', text: 'Works for me, bringing the demo build.', time: '5:54 PM', status: 'read' },
      { id: 'mw3', sender: 'them', senderName: 'Vedant', text: 'PPT updated', time: '6:03 PM' },
    ],
  },
  {
    id: 'chat-cssquad',
    name: 'CS Squad',
    avatar: '/images/college-fest.jpg',
    lastMessage: 'You: Meeting at 5?',
    time: '4:11 PM',
    unread: 0,
    online: true,
    isPinned: false,
    isGroup: true,
    members: ['Pushkar', 'Aarav', 'Vedant', 'Meera'],
    messages: [
      { id: 'cs1', sender: 'them', senderName: 'Aarav', text: 'Repo PRs are all green for tonight.', time: '3:59 PM' },
      { id: 'cs2', sender: 'me', text: 'You: Meeting at 5?', time: '4:11 PM', status: 'delivered' },
    ],
  },
  {
    id: 'chat-vedant',
    name: 'Vedant',
    avatar: '/images/story-vedant.jpg',
    lastMessage: 'Photo',
    time: '1:26 PM',
    unread: 0,
    online: true,
    isPinned: false,
    isGroup: false,
    lastMessageType: 'photo',
    messages: [
      {
        id: 've1',
        sender: 'them',
        text: 'Prism light on the terrace table worked so cleanly',
        time: '1:24 PM',
        attachment: { type: 'photo', url: '/images/daily-challenge.jpg', label: 'Terrace Prism Frame' },
      },
    ],
  },
  {
    id: 'chat-vybeai',
    name: 'VybeAI',
    avatar: '',
    lastMessage: 'Ready to craft captions, photo ideas & plans',
    time: '12:10 PM',
    unread: 1,
    online: true,
    isPinned: false,
    isGroup: false,
    isAI: true,
    messages: [
      {
        id: 'ai1',
        sender: 'them',
        senderName: 'VybeAI',
        text: 'Hey Pushkar! Ask me for golden-hour photo prompts, Pune hangout spots, or quick message rewrites. You can hide me anytime from chat settings.',
        time: '12:10 PM',
      },
    ],
  },
];

const buildInitialNotes = (): NoteItem[] => {
  const now = Date.now();
  return [
    {
      id: 'note-keya',
      userId: 'keya',
      name: 'Keya',
      avatar: '/images/story-keya.jpg',
      text: 'Chasing dome sunset',
      song: 'Midnight City · M83',
      mood: 'Golden Hour',
      postedLabel: '2m ago',
      createdAt: now - 2 * 60 * 1000,
      expiresAt: now - 2 * 60 * 1000 + NOTE_TTL_MS,
      online: true,
      replies: [],
    },
    {
      id: 'note-kirti',
      userId: 'kirti',
      name: 'Kirti',
      avatar: '/images/story-kirti.jpg',
      text: 'Coffee + DSA grind',
      song: 'Starlight · Muse',
      mood: 'Focused',
      postedLabel: '5m ago',
      createdAt: now - 5 * 60 * 1000,
      expiresAt: now - 5 * 60 * 1000 + NOTE_TTL_MS,
      online: true,
      replies: [],
    },
    {
      id: 'note-aarav',
      userId: 'aarav',
      name: 'Aarav',
      avatar: '/images/story-aarav.jpg',
      text: 'Tamhini ride Sunday?',
      mood: 'Roadtrip',
      postedLabel: '12m ago',
      createdAt: now - 12 * 60 * 1000,
      expiresAt: now - 12 * 60 * 1000 + NOTE_TTL_MS,
      online: false,
      replies: [],
    },
    {
      id: 'note-vedant',
      userId: 'vedant',
      name: 'Vedant',
      avatar: '/images/story-vedant.jpg',
      text: 'Editing fest reels',
      song: 'Afterglow · Wilkinson',
      mood: 'Creative',
      postedLabel: '28m ago',
      createdAt: now - 28 * 60 * 1000,
      expiresAt: now - 28 * 60 * 1000 + NOTE_TTL_MS,
      online: true,
      replies: [],
    },
  ];
};

const INITIAL_FRIEND_LOCATIONS: FriendLocation[] = [
  {
    id: 'loc-keya',
    name: 'Keya',
    avatar: '/images/story-keya.jpg',
    area: 'North Quad',
    updatedAgo: '2m',
    optedIn: true,
    statusNote: 'Sharing approximate campus area with Mutual Radar',
  },
  {
    id: 'loc-kirti',
    name: 'Kirti',
    avatar: '/images/story-kirti.jpg',
    area: 'Kothrud',
    updatedAgo: '6m',
    optedIn: true,
    statusNote: 'At Paud Road Espresso · Opt-in live',
  },
  {
    id: 'loc-vedant',
    name: 'Vedant',
    avatar: '/images/story-vedant.jpg',
    area: 'FC Road',
    updatedAgo: '14m',
    optedIn: true,
    statusNote: 'Editing reels near Fergusson Gate',
  },
  {
    id: 'loc-aarav',
    name: 'Aarav',
    avatar: '/images/story-aarav.jpg',
    area: 'Bavdhan',
    updatedAgo: '25m',
    optedIn: true,
    statusNote: 'Heading back from Pashan Hill',
  },
];

export const ChatView: React.FC<ChatViewProps> = ({
  threads: externalThreads,
  onSendMessage,
  onOpenCamera,
}) => {
  const [threads, setThreads] = useState<RichThread[]>(buildInitialThreads);
  const [selectedId, setSelectedId] = useState<string>('chat-kirti');
  const [mobileChatOpen, setMobileChatOpen] = useState(false);

  // Header, Search & Settings Menu
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  // Filters & VybeAI Visibility
  const [activeFilter, setActiveFilter] = useState<ChatFilter>('All');
  const [showVybeAI, setShowVybeAI] = useState(true);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  // Notes (with 24-hour auto-expiration)
  const [notes, setNotes] = useState<NoteItem[]>(buildInitialNotes);
  const [myNote, setMyNote] = useState<NoteItem | null>(null);
  const [myNoteComposerOpen, setMyNoteComposerOpen] = useState(false);
  const [noteDraftText, setNoteDraftText] = useState('');
  const [noteDraftSong, setNoteDraftSong] = useState('');
  const [noteDraftMood, setNoteDraftMood] = useState('Chill');
  const [activeFriendNote, setActiveFriendNote] = useState<NoteItem | null>(null);
  const [noteReplyText, setNoteReplyText] = useState('');

  // Opt-in Friend Location Strip & Ghost Mode Privacy
  const [myLocationSharing, setMyLocationSharing] = useState(true);
  const [ghostMode, setGhostMode] = useState(false);
  const [selectedFriendLoc, setSelectedFriendLoc] = useState<FriendLocation | null>(null);

  // Individual Conversation States
  const [draft, setDraft] = useState('');
  const [replyingTo, setReplyingTo] = useState<RichMessage | null>(null);
  const [reactionPickerMsgId, setReactionPickerMsgId] = useState<string | null>(null);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [typingThreadId, setTypingThreadId] = useState<string | null>(null);
  const [chatInfoOpen, setChatInfoOpen] = useState(false);
  const [sharedMediaOpen, setSharedMediaOpen] = useState(false);
  const [callState, setCallState] = useState<{ mode: 'voice' | 'video'; active: boolean } | null>(null);

  // Compose Modal (New Chat / Group)
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeMode, setComposeMode] = useState<'dm' | 'group'>('dm');
  const [composeQuery, setComposeQuery] = useState('');
  const [groupNameDraft, setGroupNameDraft] = useState('');
  const [groupSelectedIds, setGroupSelectedIds] = useState<string[]>([]);

  // Long-press timer ref for pinning
  const longPressRef = useRef<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync any external story replies pushed through App.tsx into local threads
  useEffect(() => {
    setThreads((prev) =>
      prev.map((local) => {
        const ext = externalThreads.find(
          (e) => e.id === local.id || e.name.toLowerCase() === local.name.toLowerCase()
        );
        if (!ext) return local;
        const knownIds = new Set(local.messages.map((m) => m.id));
        const incoming = ext.messages
          .filter((m) => !knownIds.has(m.id) && m.text.startsWith('Replied to story:'))
          .map<RichMessage>((m) => ({
            id: m.id,
            sender: m.sender,
            text: m.text,
            time: m.time,
            status: 'read',
          }));
        if (incoming.length === 0) return local;
        const last = incoming[incoming.length - 1];
        return {
          ...local,
          lastMessage: last.text,
          time: 'Now',
          messages: [...local.messages, ...incoming],
        };
      })
    );
  }, [externalThreads]);

  // Automatic 24-hour expiration check for Notes
  useEffect(() => {
    const pruneExpired = () => {
      const now = Date.now();
      setNotes((prev) => prev.filter((n) => n.expiresAt > now));
      setMyNote((prev) => (prev && prev.expiresAt <= now ? null : prev));
    };
    const interval = window.setInterval(pruneExpired, 30000);
    return () => window.clearInterval(interval);
  }, []);

  // Voice recording timer
  useEffect(() => {
    if (!isRecordingVoice) {
      setRecordingSeconds(0);
      return;
    }
    const timer = window.setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [isRecordingVoice]);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === selectedId) || threads.find((t) => showVybeAI || !t.isAI) || threads[0],
    [threads, selectedId, showVybeAI]
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages.length, typingThreadId]);

  const visibleThreadsBase = useMemo(
    () => threads.filter((t) => (showVybeAI ? true : !t.isAI)),
    [threads, showVybeAI]
  );

  const pinnedCount = useMemo(
    () => visibleThreadsBase.filter((t) => t.isPinned).length,
    [visibleThreadsBase]
  );

  const unreadCount = useMemo(
    () => visibleThreadsBase.reduce((acc, t) => acc + t.unread, 0),
    [visibleThreadsBase]
  );

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = visibleThreadsBase.filter((t) => {
      if (activeFilter === 'Pinned' && !t.isPinned) return false;
      if (activeFilter === 'Unread' && t.unread === 0) return false;
      if (activeFilter === 'Groups' && !t.isGroup) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.lastMessage.toLowerCase().includes(q)
      );
    });

    // Keep pinned threads prioritized at top in All/Pinned
    return [...list].sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
  }, [visibleThreadsBase, activeFilter, searchQuery]);

  const openConversation = (threadId: string) => {
    setSelectedId(threadId);
    setMobileChatOpen(true);
    setReplyingTo(null);
    setReactionPickerMsgId(null);
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unread: 0 } : t))
    );
  };

  const togglePinThread = (threadId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, isPinned: !t.isPinned } : t))
    );
  };

  const toggleMuteThread = (threadId: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, isMuted: !t.isMuted } : t))
    );
  };

  const sendRichMessage = (
    threadId: string,
    payload: Omit<RichMessage, 'id' | 'sender' | 'time' | 'status'>
  ) => {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg: RichMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'me',
      time: now,
      status: 'delivered',
      ...payload,
    };

    const previewText = payload.attachment
      ? payload.attachment.type === 'photo'
        ? 'Photo'
        : 'Video'
      : payload.voiceNote
        ? `Voice note (${payload.voiceNote.duration})`
        : payload.text;

    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              lastMessage: t.isGroup ? `You: ${previewText}` : previewText,
              time: 'Now',
              unread: 0,
              lastMessageType: payload.attachment?.type === 'photo' ? 'photo' : 'text',
              messages: [...t.messages, newMsg],
            }
          : t
      )
    );
    onSendMessage(threadId, previewText);

    // Simulated friend / VybeAI local prototype reply & read receipt
    const target = threads.find((t) => t.id === threadId);
    if (target) {
      setTypingThreadId(threadId);
      window.setTimeout(() => {
        setThreads((prev) =>
          prev.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === newMsg.id ? { ...m, status: 'read' } : m
                  ),
                }
              : t
          )
        );
      }, 650);

      window.setTimeout(() => {
        setTypingThreadId((curr) => (curr === threadId ? null : curr));
        const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const replyText = target.isAI
          ? `Got it! Here’s a quick VybeAI idea for "${previewText.slice(0, 32)}": pair a soft Bubble Blue highlight with a candid dusk frame.`
          : target.isGroup
            ? 'Looks good! See everyone at 5 PM.'
            : payload.voiceNote
              ? 'Just listened — sounds super clear!'
              : payload.attachment
                ? 'Love that shot! Send the full res too.'
                : 'Just saw this — let’s sync up in a bit!';

        setThreads((prev) =>
          prev.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  lastMessage: target.isGroup ? `${target.members?.[1] || 'Kirti'}: ${replyText}` : replyText,
                  time: 'Now',
                  messages: [
                    ...t.messages,
                    {
                      id: `reply-${Date.now()}`,
                      sender: 'them',
                      senderName: target.isAI ? 'VybeAI' : target.isGroup ? target.members?.[1] || 'Kirti' : target.name,
                      text: replyText,
                      time: replyTime,
                    },
                  ],
                }
              : t
          )
        );
      }, 1300);
    }
  };

  const handleSubmitMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !activeThread) return;
    sendRichMessage(activeThread.id, {
      text: draft.trim(),
      replyTo: replyingTo
        ? {
            id: replyingTo.id,
            senderName: replyingTo.sender === 'me' ? 'You' : replyingTo.senderName || activeThread.name,
            text: replyingTo.attachment ? replyingTo.attachment.label : replyingTo.text,
          }
        : undefined,
    });
    setDraft('');
    setReplyingTo(null);
  };

  const handleSendVoiceNote = () => {
    if (!activeThread) return;
    const secs = Math.max(2, recordingSeconds);
    const formatted = `0:${String(secs).padStart(2, '0')}`;
    setIsRecordingVoice(false);
    sendRichMessage(activeThread.id, {
      text: 'Voice message',
      voiceNote: {
        duration: formatted,
        bars: [35, 70, 48, 92, 60, 84, 42, 76, 58, 90, 50, 68],
      },
    });
  };

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeThread) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        sendRichMessage(activeThread.id, {
          text: file.name,
          attachment: {
            type: file.type.startsWith('video') ? 'video' : 'photo',
            url: reader.result,
            label: file.name,
          },
        });
      }
    };
    reader.readAsDataURL(file);
    setAttachMenuOpen(false);
    e.target.value = '';
  };

  const toggleReaction = (msgId: string, emoji: string) => {
    if (!activeThread) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: t.messages.map((m) => {
                if (m.id !== msgId) return m;
                const existing = m.reactions || [];
                const next = existing.includes(emoji)
                  ? existing.filter((r) => r !== emoji)
                  : [...existing, emoji];
                return { ...m, reactions: next };
              }),
            }
          : t
      )
    );
    setReactionPickerMsgId(null);
  };

  const deleteMessage = (msgId: string) => {
    if (!activeThread) return;
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== activeThread.id) return t;
        const remaining = t.messages.filter((m) => m.id !== msgId);
        const last = remaining[remaining.length - 1];
        return {
          ...t,
          messages: remaining,
          lastMessage: last ? last.text : 'No messages yet',
        };
      })
    );
  };

  const saveMyNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteDraftText.trim() && !noteDraftSong.trim()) return;
    const now = Date.now();
    setMyNote({
      id: 'my-note',
      userId: 'me',
      name: 'Your Note',
      avatar: '',
      text: noteDraftText.trim() || 'Vibing right now',
      song: noteDraftSong.trim() || undefined,
      mood: noteDraftMood,
      postedLabel: 'Just now',
      createdAt: now,
      expiresAt: now + NOTE_TTL_MS,
      online: true,
      replies: [],
    });
    setMyNoteComposerOpen(false);
  };

  const handleReplyToFriendNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFriendNote || !noteReplyText.trim()) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const replyContent = noteReplyText.trim();

    setNotes((prev) =>
      prev.map((n) =>
        n.id === activeFriendNote.id
          ? {
              ...n,
              replies: [...n.replies, { id: `nr-${Date.now()}`, author: 'You', text: replyContent, time: now }],
            }
          : n
      )
    );

    const matchingThread = threads.find(
      (t) => t.name.toLowerCase() === activeFriendNote.name.toLowerCase()
    );
    if (matchingThread) {
      sendRichMessage(matchingThread.id, {
        text: `Replied to Note ("${activeFriendNote.text}"): ${replyContent}`,
      });
    }

    setNoteReplyText('');
    setActiveFriendNote(null);
  };

  const startNewDM = (person: { id: string; name: string; avatar: string; online: boolean }) => {
    const existing = threads.find((t) => !t.isGroup && t.name.toLowerCase() === person.name.toLowerCase());
    if (existing) {
      setComposeOpen(false);
      openConversation(existing.id);
      return;
    }
    const newThread: RichThread = {
      id: `chat-${person.id}-${Date.now()}`,
      name: person.name,
      avatar: person.avatar,
      lastMessage: 'Start your iridescent conversation',
      time: 'Now',
      unread: 0,
      online: person.online,
      isPinned: false,
      isGroup: false,
      messages: [],
    };
    setThreads((prev) => [newThread, ...prev]);
    setComposeOpen(false);
    openConversation(newThread.id);
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupNameDraft.trim() || groupSelectedIds.length === 0) return;
    const chosenNames = INITIAL_PEOPLE_DIRECTORY.filter((p) => groupSelectedIds.includes(p.id)).map(
      (p) => p.name.split(' ')[0]
    );
    const newGroup: RichThread = {
      id: `group-${Date.now()}`,
      name: groupNameDraft.trim(),
      avatar: '/images/campus-vibes.jpg',
      lastMessage: `Group created with ${chosenNames.join(', ')}`,
      time: 'Now',
      unread: 0,
      online: true,
      isPinned: false,
      isGroup: true,
      members: ['Pushkar', ...chosenNames],
      messages: [
        {
          id: `gm-${Date.now()}`,
          sender: 'me',
          text: `Welcome to ${groupNameDraft.trim()}!`,
          time: 'Now',
          status: 'read',
        },
      ],
    };
    setThreads((prev) => [newGroup, ...prev]);
    setGroupNameDraft('');
    setGroupSelectedIds([]);
    setComposeOpen(false);
    openConversation(newGroup.id);
  };

  // Shared Luminous Iridescent Glass style matching approved Profile Page
  const glassPanelStyle: React.CSSProperties = {
    background:
      'linear-gradient(148deg, rgba(245, 244, 242, 0.56) 0%, rgba(226, 238, 255, 0.44) 48%, rgba(255, 224, 242, 0.48) 100%)',
    backdropFilter: 'blur(26px) saturate(165%)',
    WebkitBackdropFilter: 'blur(26px) saturate(165%)',
    boxShadow:
      'inset 0 1.5px 1px rgba(255, 255, 255, 0.85), inset 0 -1px 0 rgba(200, 169, 255, 0.35), 0 16px 38px -14px rgba(45, 58, 110, 0.2)',
  };

  const sharedMediaList = useMemo(() => {
    if (!activeThread) return SAMPLE_MEDIA_GALLERY;
    const fromMsgs = activeThread.messages
      .filter((m) => m.attachment)
      .map((m) => m.attachment!);
    return [...fromMsgs, ...SAMPLE_MEDIA_GALLERY];
  }, [activeThread]);

  return (
    <>
      {/* Scoped Luminous Holographic Glass Background (Matches Approved Profile Design Language) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-[1]" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(145deg, #AEDDFC 0%, #C6C5FC 26%, #DBC4FF 52%, #F6C5E2 78%, #BEE6FD 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: [
              'radial-gradient(58% 48% at 16% 12%, rgba(245, 244, 242, 0.72) 0%, rgba(155, 231, 255, 0.42) 45%, transparent 78%)',
              'radial-gradient(54% 46% at 86% 18%, rgba(255, 182, 213, 0.62) 0%, rgba(200, 169, 255, 0.34) 48%, transparent 80%)',
              'radial-gradient(48% 42% at 82% 62%, rgba(248, 240, 160, 0.44) 0%, rgba(255, 182, 213, 0.28) 46%, transparent 78%)',
              'radial-gradient(56% 48% at 16% 74%, rgba(155, 231, 255, 0.52) 0%, rgba(200, 169, 255, 0.32) 48%, transparent 80%)',
              'radial-gradient(60% 45% at 52% 96%, rgba(245, 244, 242, 0.55) 0%, rgba(200, 169, 255, 0.3) 50%, transparent 82%)',
            ].join(', '),
          }}
        />
        <div
          className="absolute -inset-[12%] animate-glass-sheen"
          style={{
            background:
              'linear-gradient(125deg, transparent 16%, rgba(245,244,242,0.42) 32%, rgba(155,231,255,0.28) 38%, rgba(255,255,255,0.48) 42%, transparent 56%, rgba(255,182,213,0.24) 70%, rgba(248,240,160,0.28) 76%, transparent 88%)',
          }}
        />
        <div className="soap-bubble animate-bubble-slow absolute top-[12%] left-[3%] w-16 h-16 opacity-60" />
        <div className="soap-bubble animate-bubble-alt absolute top-[22%] right-[4%] w-12 h-12 opacity-55" />
        <div className="hidden lg:block soap-bubble animate-bubble-slow absolute bottom-[16%] left-[5%] w-24 h-24 opacity-45" />
      </div>

      {/* Main Responsive Chats Container */}
      <div className="relative z-10 w-full max-w-[460px] md:max-w-[820px] lg:max-w-[1160px] mx-auto px-3.5 sm:px-6 pt-3 sm:pt-5 pb-28 text-[#111318]">
        {/* TOP HEADER: Vybechat Mascot + Wordmark + Search + Three-Dot Menu */}
        <header className="relative flex items-center justify-between py-1.5 mb-3">
          <div className="flex items-center gap-2">
            <VybeBubbleMascot
              size={38}
              className="drop-shadow-[0_4px_12px_rgba(76,94,160,0.28)]"
            />
          </div>

          {/* Crisp Vybechat Wordmark with signature swoosh */}
          <div className="absolute left-1/2 -translate-x-1/2 inline-flex flex-col items-center leading-none select-none">
            <span className="font-display font-bold text-[22px] tracking-[-0.022em]">
              <span className="text-[#111318]">Vybe</span>
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    'linear-gradient(95deg, #1E4D8C 0%, #5B43B8 52%, #B8357B 100%)',
                }}
              >
                chat
              </span>
            </span>
            <svg
              width="82"
              height="6"
              viewBox="0 0 100 10"
              fill="none"
              className="-mt-0.5 translate-x-2"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="chatHeaderSwoosh" x1="0" y1="5" x2="100" y2="5" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#9BE7FF" stopOpacity="0.3" />
                  <stop offset="35%" stopColor="#5B43B8" />
                  <stop offset="75%" stopColor="#C8A9FF" />
                  <stop offset="100%" stopColor="#FFB6D5" />
                </linearGradient>
              </defs>
              <path
                d="M4 7.5 C32 2.2, 68 2.2, 96 6.8"
                stroke="url(#chatHeaderSwoosh)"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="flex items-center gap-1.5 relative">
            <button
              type="button"
              onClick={() => {
                setSearchOpen((v) => !v);
                setMenuOpen(false);
              }}
              aria-label="Search chats"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                searchOpen
                  ? 'bg-[#F5F4F2]/85 text-[#111318] shadow-sm'
                  : 'bg-[#F5F4F2]/45 hover:bg-[#F5F4F2]/75 text-[#111318] border border-white/75'
              }`}
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Chats menu"
              className="w-9 h-9 rounded-full bg-[#F5F4F2]/45 hover:bg-[#F5F4F2]/75 border border-white/75 flex items-center justify-center text-[#111318] transition-all cursor-pointer"
            >
              <MoreVertical className="w-[18px] h-[18px]" />
            </button>

            {/* Three-dot Menu Popover */}
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)} aria-hidden="true" />
                <div
                  className="absolute right-0 top-11 z-30 w-60 rounded-2xl border border-white/85 p-2 space-y-1 shadow-xl"
                  style={glassPanelStyle}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setShowVybeAI((v) => !v);
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/50 text-xs font-bold text-[#111318] cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Bot className="w-4 h-4 text-[#4B368A]" />
                      <span>{showVybeAI ? 'Hide VybeAI' : 'Show VybeAI'}</span>
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/70">
                      {showVybeAI ? 'Visible' : 'Hidden'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setGhostMode((g) => !g);
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/50 text-xs font-bold text-[#111318] cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      {ghostMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-[#1E3A68]" />}
                      <span>Ghost Mode</span>
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/70">
                      {ghostMode ? 'On' : 'Off'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setThreads((prev) => prev.map((t) => ({ ...t, unread: 0 })));
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/50 text-xs font-bold text-[#111318] cursor-pointer"
                  >
                    <CheckCheck className="w-4 h-4 text-[#0F766E]" />
                    <span>Mark All as Read</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setSettingsModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/50 text-xs font-bold text-[#111318] cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#4B368A]" />
                    <span>Chat &amp; AI Settings</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        {/* Expandable Search Input */}
        {searchOpen && (
          <div className="mb-3">
            <div
              className="rounded-2xl border border-white/80 flex items-center px-3.5 h-10"
              style={glassPanelStyle}
            >
              <Search className="w-4 h-4 text-[#1E3A68] mr-2 shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search friends, groups, or messages..."
                className="w-full bg-transparent text-xs sm:text-sm text-[#111318] placeholder:text-[#111318]/50 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="text-[#111318]/60 hover:text-[#111318] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* DESKTOP SPLIT-PANE / MOBILE VERTICAL COMPOSITION */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* LEFT PANEL (Full width on mobile when chat isn't open; 5 cols on desktop) */}
          <div
            className={`lg:col-span-5 relative space-y-2.5 ${
              mobileChatOpen ? 'hidden lg:block' : 'block'
            }`}
          >
            {/* 1. HORIZONTALLY SCROLLABLE NOTES SECTION */}
            <section aria-label="Notes">
              <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-1">
                {/* Your Note / Add Note Tile */}
                <button
                  type="button"
                  onClick={() => {
                    setNoteDraftText(myNote?.text || '');
                    setNoteDraftSong(myNote?.song || '');
                    setNoteDraftMood(myNote?.mood || 'Chill');
                    setMyNoteComposerOpen(true);
                  }}
                  className="group relative w-[86px] shrink-0 rounded-[20px] border border-white/80 px-2 py-2.5 flex flex-col items-center text-center transition-transform duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                  style={glassPanelStyle}
                >
                  {myNote && (
                    <span className="mb-1 px-1.5 py-0.5 rounded-full bg-white/80 text-[9.5px] font-bold text-[#111318] line-clamp-1 max-w-full shadow-xs">
                      {myNote.text}
                    </span>
                  )}
                  <div className="relative w-12 h-12 flex items-center justify-center">
                    <VybeBubbleMascot size={46} />
                    <span
                      className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#F5F4F2] border border-white shadow-sm flex items-center justify-center text-[#111318]"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    </span>
                  </div>
                  <span className="mt-1.5 text-[11px] font-bold text-[#111318] truncate w-full">
                    {myNote ? 'Edit Note' : 'Your Note'}
                  </span>
                  <span className="text-[9.5px] text-[#111318]/65 truncate w-full">
                    {myNote ? myNote.song || myNote.mood || '24h live' : 'Share mood'}
                  </span>
                </button>

                {/* Friends' Notes */}
                {notes.map((note) => (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => setActiveFriendNote(note)}
                    className="group relative w-[92px] shrink-0 rounded-[20px] border border-white/80 px-2 py-2.5 flex flex-col items-center text-center transition-transform duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                    style={glassPanelStyle}
                  >
                    {/* Floating Note bubble */}
                    <div className="mb-1 px-1.5 py-0.5 rounded-xl bg-white/75 border border-white text-[9.5px] font-semibold text-[#111318] line-clamp-1 max-w-full shadow-xs">
                      {note.text}
                    </div>

                    <div className="relative">
                      <div className="w-12 h-12 rounded-full p-[2px] iridescent-ring">
                        <img
                          src={note.avatar}
                          alt={note.name}
                          className="w-full h-full rounded-full object-cover border border-white"
                        />
                      </div>
                      {note.online && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#10B981] ring-2 ring-[#F5F4F2]" />
                      )}
                    </div>

                    <span className="mt-1 text-[11.5px] font-bold text-[#111318] truncate w-full">
                      {note.name}
                    </span>
                    <span className="text-[9.5px] text-[#111318]/65 truncate w-full">
                      {note.postedLabel}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* 2. COMPACT OPT-IN FRIEND LOCATION STRIP */}
            <section aria-label="Friend Locations" className="py-0.5">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {/* Compact Ghost Mode / Sharing Status Chip */}
                <button
                  type="button"
                  onClick={() => {
                    if (ghostMode) {
                      setGhostMode(false);
                      setMyLocationSharing(true);
                    } else {
                      setGhostMode(true);
                    }
                  }}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[11px] font-bold transition-all cursor-pointer ${
                    ghostMode || !myLocationSharing
                      ? 'bg-[#111318]/85 text-[#F5F4F2] border-white/40'
                      : 'bg-white/60 text-[#111318] border-white/85 hover:bg-white/85'
                  }`}
                >
                  {ghostMode || !myLocationSharing ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5 text-[#9BE7FF]" />
                      <span>Ghost Mode</span>
                    </>
                  ) : (
                    <>
                      <MapPin className="w-3.5 h-3.5 text-[#1E3A68]" />
                      <span>Live · Kothrud</span>
                    </>
                  )}
                </button>

                {/* Friends who opted into location sharing */}
                {INITIAL_FRIEND_LOCATIONS.filter((f) => f.optedIn).map((friend) => (
                  <button
                    key={friend.id}
                    type="button"
                    onClick={() => setSelectedFriendLoc(friend)}
                    className="shrink-0 inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-white/48 hover:bg-white/75 border border-white/80 text-[11px] transition-all cursor-pointer"
                  >
                    <img
                      src={friend.avatar}
                      alt={friend.name}
                      className="w-5 h-5 rounded-full object-cover ring-1 ring-white"
                    />
                    <span className="font-bold text-[#111318]">{friend.name}</span>
                    <span className="text-[#111318]/70">· {friend.area}</span>
                    <span className="text-[9.5px] text-[#111318]/50">{friend.updatedAgo}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* 3. CHAT FILTERS (All | Pinned | Unread | Groups) */}
            <section aria-label="Chat Filters">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                {(['All', 'Pinned', 'Unread', 'Groups'] as ChatFilter[]).map((filter) => {
                  const isActive = activeFilter === filter;
                  const badge =
                    filter === 'Pinned' ? pinnedCount : filter === 'Unread' ? unreadCount : 0;

                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setActiveFilter(filter)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'iridescent-pill-active text-[#111318] scale-[1.02]'
                          : 'bg-white/48 hover:bg-white/72 text-[#111318]/85 border border-white/80'
                      }`}
                    >
                      <span>{filter}</span>
                      {badge > 0 && (
                        <span
                          className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold inline-flex items-center justify-center ${
                            isActive
                              ? 'bg-[#111318]/15 text-[#111318]'
                              : 'bg-white/85 text-[#111318]'
                          }`}
                        >
                          {badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 4. ORGANISED VERTICALLY SCROLLABLE CHAT LIST */}
            <section
              aria-label="Conversations"
              className="relative rounded-[26px] border border-white/80 overflow-hidden"
              style={glassPanelStyle}
            >
              <div className="max-h-[470px] lg:h-[528px] overflow-y-auto no-scrollbar divide-y divide-[#111318]/8 pb-16">
                {filteredThreads.length === 0 ? (
                  <div className="p-8 text-center space-y-2">
                    <p className="text-sm font-bold text-[#111318]">No conversations match this filter</p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveFilter('All');
                        setSearchQuery('');
                      }}
                      className="px-4 py-1.5 rounded-full iridescent-pill-active text-xs font-bold cursor-pointer"
                    >
                      Show All Chats
                    </button>
                  </div>
                ) : (
                  filteredThreads.map((thread) => {
                    const isSelected = activeThread?.id === thread.id;
                    return (
                      <div
                        key={thread.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => openConversation(thread.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            openConversation(thread.id);
                          }
                        }}
                        onMouseDown={() => {
                          longPressRef.current = window.setTimeout(() => {
                            togglePinThread(thread.id);
                          }, 550);
                        }}
                        onMouseUp={() => {
                          if (longPressRef.current) clearTimeout(longPressRef.current);
                        }}
                        onMouseLeave={() => {
                          if (longPressRef.current) clearTimeout(longPressRef.current);
                        }}
                        className={`group w-full flex items-center gap-3 px-3.5 py-3 text-left transition-colors cursor-pointer ${
                          isSelected ? 'lg:bg-white/45' : 'hover:bg-white/30'
                        }`}
                      >
                        {/* Avatar (Group icon, VybeAI bubble, or photo avatar) */}
                        <div className="relative shrink-0">
                          {thread.isGroup ? (
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#9BE7FF]/75 via-[#C8A9FF]/70 to-[#FFB6D5]/75 border border-white/90 flex items-center justify-center shadow-sm">
                              <Users className="w-5 h-5 text-[#111318]" strokeWidth={2} />
                            </div>
                          ) : thread.isAI ? (
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#9BE7FF]/80 to-[#C8A9FF]/80 border border-white flex items-center justify-center shadow-sm">
                              <Bot className="w-5 h-5 text-[#111318]" />
                            </div>
                          ) : (
                            <div className="w-12 h-12 rounded-full p-[1.5px] bg-gradient-to-tr from-[#9BE7FF] via-[#C8A9FF] to-[#FFB6D5]">
                              <img
                                src={thread.avatar}
                                alt={thread.name}
                                className="w-full h-full rounded-full object-cover border border-white"
                              />
                            </div>
                          )}

                          {thread.online && !thread.isGroup && (
                            <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#10B981] ring-2 ring-[#F5F4F2]" />
                          )}
                        </div>

                        {/* Middle: Name + Last Message Preview */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[14px] font-bold text-[#111318] truncate">
                              {thread.name}
                            </span>
                            {thread.isStarred && (
                              <Sparkles className="w-3.5 h-3.5 text-[#946800] fill-[#F8F0A0] shrink-0" />
                            )}
                            {thread.isAI && (
                              <span className="px-1.5 py-0.2 rounded-full bg-white/75 text-[9.5px] font-bold text-[#4B368A]">
                                AI
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1 mt-0.5 text-xs text-[#111318]/75 truncate">
                            {thread.lastMessageType === 'read' && (
                              <CheckCheck className="w-3.5 h-3.5 text-[#1E4D8C] shrink-0" />
                            )}
                            {thread.lastMessageType === 'photo' && (
                              <Camera className="w-3.5 h-3.5 text-[#4B368A] shrink-0" />
                            )}
                            <span className="truncate">{thread.lastMessage}</span>
                          </div>
                        </div>

                        {/* Right: Timestamp + Unread Badge + Pin/Mute Indicator */}
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className="text-[10.5px] font-semibold text-[#111318]/65">
                            {thread.time}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {thread.unread > 0 && (
                              <span
                                className="min-w-[20px] h-5 px-1.5 rounded-full text-[10.5px] font-bold text-[#111318] flex items-center justify-center shadow-xs"
                                style={{
                                  background:
                                    'linear-gradient(135deg, #9BE7FF 0%, #C8A9FF 55%, #FFB6D5 100%)',
                                }}
                              >
                                {thread.unread}
                              </span>
                            )}
                            {thread.isMuted && (
                              <BellOff className="w-3.5 h-3.5 text-[#111318]/50" />
                            )}
                            <button
                              type="button"
                              onClick={(e) => togglePinThread(thread.id, e)}
                              aria-label={thread.isPinned ? `Unpin ${thread.name}` : `Pin ${thread.name}`}
                              title={thread.isPinned ? 'Unpin chat' : 'Pin chat'}
                              className={`p-1 rounded-full transition-all cursor-pointer ${
                                thread.isPinned
                                  ? 'text-[#4B368A] opacity-100'
                                  : 'text-[#111318]/35 opacity-0 group-hover:opacity-100 hover:text-[#111318]'
                              }`}
                            >
                              <Pin className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Subtle status footer when VybeAI is hidden */}
              {!showVybeAI && (
                <div className="px-4 py-2 bg-white/35 border-t border-white/60 flex items-center justify-between text-[11px]">
                  <span className="text-[#111318]/70 font-medium">VybeAI assistant is hidden</span>
                  <button
                    type="button"
                    onClick={() => setShowVybeAI(true)}
                    className="font-bold text-[#4B368A] hover:underline cursor-pointer"
                  >
                    Restore VybeAI
                  </button>
                </div>
              )}
            </section>

            {/* 5. FLOATING CIRCULAR COMPOSE BUTTON (Bottom-right of Chat List) */}
            <button
              type="button"
              onClick={() => setComposeOpen(true)}
              aria-label="New Chat"
              className="fixed lg:absolute bottom-22 right-5 lg:bottom-4 lg:right-4 z-30 w-13 h-13 rounded-full border border-white/90 flex items-center justify-center text-[#111318] shadow-[0_12px_28px_rgba(76,64,148,0.35)] transition-transform duration-200 hover:scale-108 active:scale-95 cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, #9BE7FF 0%, #C8A9FF 55%, #FFB6D5 100%)',
              }}
            >
              <SquarePen className="w-5 h-5 stroke-[2.1]" />
            </button>
          </div>

          {/* RIGHT PANEL: DEDICATED INDIVIDUAL CHAT INTERFACE */}
          <section
            aria-label="Active Conversation"
            className={`lg:col-span-7 rounded-[28px] border border-white/85 flex flex-col overflow-hidden min-h-[580px] lg:h-[714px] ${
              mobileChatOpen ? 'flex' : 'hidden lg:flex'
            }`}
            style={glassPanelStyle}
          >
            {activeThread ? (
              <>
                {/* Conversation Top Header */}
                <div className="px-4 py-3 border-b border-white/65 bg-white/30 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => setMobileChatOpen(false)}
                      aria-label="Back to chat list"
                      className="lg:hidden w-8 h-8 rounded-full bg-white/65 flex items-center justify-center text-[#111318] cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>

                    {activeThread.isGroup ? (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#9BE7FF]/80 to-[#FFB6D5]/80 border border-white flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4 text-[#111318]" />
                      </div>
                    ) : activeThread.isAI ? (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#9BE7FF]/85 to-[#C8A9FF]/85 border border-white flex items-center justify-center shrink-0">
                        <Bot className="w-5 h-5 text-[#111318]" />
                      </div>
                    ) : (
                      <img
                        src={activeThread.avatar}
                        alt={activeThread.name}
                        className="w-10 h-10 rounded-full object-cover border border-white shrink-0"
                      />
                    )}

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h2 className="text-sm sm:text-[15px] font-bold text-[#111318] truncate">
                          {activeThread.name}
                        </h2>
                        {activeThread.isPinned && <Pin className="w-3 h-3 text-[#4B368A]" />}
                      </div>
                      <p className="text-[11px] font-semibold text-[#1E4D8C] truncate">
                        {typingThreadId === activeThread.id
                          ? 'Typing...'
                          : activeThread.isGroup
                            ? `${activeThread.members?.length || 4} members · Active`
                            : activeThread.online
                              ? 'Active now'
                              : 'Recently active'}
                      </p>
                    </div>
                  </div>

                  {/* Call, Video, Media & Chat Info Controls */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setCallState({ mode: 'voice', active: true })}
                      aria-label="Voice call"
                      className="w-8 h-8 rounded-full bg-white/55 hover:bg-white/85 border border-white/80 flex items-center justify-center text-[#111318] cursor-pointer"
                    >
                      <Phone className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCallState({ mode: 'video', active: true })}
                      aria-label="Video call"
                      className="w-8 h-8 rounded-full bg-white/55 hover:bg-white/85 border border-white/80 flex items-center justify-center text-[#111318] cursor-pointer"
                    >
                      <Video className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSharedMediaOpen(true)}
                      aria-label="Shared media gallery"
                      className="w-8 h-8 rounded-full bg-white/55 hover:bg-white/85 border border-white/80 flex items-center justify-center text-[#111318] cursor-pointer"
                    >
                      <ImageIcon className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setChatInfoOpen(true)}
                      aria-label="Chat info"
                      className="w-8 h-8 rounded-full bg-white/55 hover:bg-white/85 border border-white/80 flex items-center justify-center text-[#111318] cursor-pointer"
                    >
                      <Info className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Active Voice/Video Call Banner */}
                {callState?.active && (
                  <div className="px-4 py-2.5 bg-gradient-to-r from-[#9BE7FF]/70 via-[#C8A9FF]/70 to-[#FFB6D5]/70 border-b border-white/75 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#111318]">
                      <span className="w-2 h-2 rounded-full bg-[#10B981] animate-ping" />
                      <span>
                        {callState.mode === 'video' ? 'Encrypted Video Call' : 'Iridescent Voice Call'} with{' '}
                        {activeThread.name} · 00:08 (Prototype)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCallState(null)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#111318] text-[#F5F4F2] text-[11px] font-bold cursor-pointer"
                    >
                      <PhoneOff className="w-3 h-3" />
                      <span>End</span>
                    </button>
                  </div>
                )}

                {/* Messages Stream */}
                <div className="flex-1 p-4 space-y-3 overflow-y-auto no-scrollbar">
                  {activeThread.messages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-2">
                      <div className="soap-bubble w-14 h-14" />
                      <p className="text-sm font-bold text-[#111318]">Say hey to {activeThread.name}</p>
                      <p className="text-xs text-[#111318]/65">
                        Send a message, photo, or voice pulse below.
                      </p>
                    </div>
                  )}

                  {activeThread.messages.map((msg) => {
                    const isMe = msg.sender === 'me';
                    return (
                      <div
                        key={msg.id}
                        className={`group flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        {!isMe && activeThread.isGroup && msg.senderName && (
                          <span className="text-[10.5px] font-bold text-[#4B368A] ml-2 mb-0.5">
                            {msg.senderName}
                          </span>
                        )}

                        <div className={`flex items-end gap-1.5 max-w-[84%] ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                          {/* Message Bubble */}
                          <div
                            className={`relative rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed shadow-xs border ${
                              isMe
                                ? 'rounded-br-sm border-white/90 text-[#111318] font-medium'
                                : 'rounded-bl-sm bg-white/70 border-white/85 text-[#111318]'
                            }`}
                            style={
                              isMe
                                ? {
                                    background:
                                      'linear-gradient(135deg, rgba(155,231,255,0.88) 0%, rgba(200,169,255,0.82) 55%, rgba(255,182,213,0.85) 100%)',
                                  }
                                : undefined
                            }
                          >
                            {/* Quoted Reply Preview */}
                            {msg.replyTo && (
                              <div className="mb-1.5 px-2.5 py-1 rounded-xl bg-white/55 border-l-2 border-[#4B368A] text-[11px]">
                                <div className="font-bold text-[#4B368A]">{msg.replyTo.senderName}</div>
                                <div className="truncate text-[#111318]/75">{msg.replyTo.text}</div>
                              </div>
                            )}

                            {/* Attachment Preview */}
                            {msg.attachment && (
                              <div className="mb-1.5 rounded-xl overflow-hidden border border-white/80 max-w-[230px]">
                                <img
                                  src={msg.attachment.url}
                                  alt={msg.attachment.label}
                                  className="w-full h-36 object-cover"
                                />
                                <div className="px-2 py-1 bg-[#111318]/70 text-[#F5F4F2] text-[10px] font-medium flex items-center justify-between">
                                  <span>{msg.attachment.label}</span>
                                  <span>{msg.attachment.type.toUpperCase()}</span>
                                </div>
                              </div>
                            )}

                            {/* Voice Note Player */}
                            {msg.voiceNote ? (
                              <div className="flex items-center gap-2.5 min-w-[175px]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPlayingVoiceId((curr) => (curr === msg.id ? null : msg.id))
                                  }
                                  aria-label="Play voice message"
                                  className="w-8 h-8 rounded-full bg-[#111318] text-[#F5F4F2] flex items-center justify-center cursor-pointer shrink-0"
                                >
                                  {playingVoiceId === msg.id ? (
                                    <Pause className="w-3.5 h-3.5" />
                                  ) : (
                                    <Play className="w-3.5 h-3.5 translate-x-0.5" />
                                  )}
                                </button>
                                <div className="flex items-center gap-0.5 flex-1 h-5">
                                  {msg.voiceNote.bars.map((h, i) => (
                                    <span
                                      key={i}
                                      className={`w-1 rounded-full transition-all ${
                                        playingVoiceId === msg.id ? 'bg-[#4B368A]' : 'bg-[#111318]/45'
                                      }`}
                                      style={{ height: `${Math.max(25, h)}%` }}
                                    />
                                  ))}
                                </div>
                                <span className="text-[10.5px] font-bold">{msg.voiceNote.duration}</span>
                              </div>
                            ) : (
                              <span>{msg.text}</span>
                            )}

                            {/* Emoji Reactions Strip */}
                            {msg.reactions && msg.reactions.length > 0 && (
                              <div className="mt-1 flex flex-wrap gap-1">
                                {msg.reactions.map((emoji) => (
                                  <button
                                    key={emoji}
                                    type="button"
                                    onClick={() => toggleReaction(msg.id, emoji)}
                                    className="px-1.5 py-0.5 rounded-full bg-white/85 border border-white text-[11px] shadow-xs cursor-pointer"
                                  >
                                    {emoji}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Hover Action Controls: React, Reply, Delete */}
                          <div className="relative flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() =>
                                setReactionPickerMsgId((curr) => (curr === msg.id ? null : msg.id))
                              }
                              aria-label="React to message"
                              className="w-6 h-6 rounded-full bg-white/65 hover:bg-white flex items-center justify-center text-[#111318]/75 cursor-pointer"
                            >
                              <Smile className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setReplyingTo(msg)}
                              aria-label="Reply to message"
                              className="w-6 h-6 rounded-full bg-white/65 hover:bg-white flex items-center justify-center text-[#111318]/75 cursor-pointer"
                            >
                              <Reply className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteMessage(msg.id)}
                              aria-label="Delete message"
                              className="w-6 h-6 rounded-full bg-white/65 hover:bg-white flex items-center justify-center text-[#9F1239] cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>

                            {reactionPickerMsgId === msg.id && (
                              <div className="absolute bottom-7 right-0 z-20 px-2 py-1 rounded-full bg-white/95 border border-white shadow-lg flex items-center gap-1">
                                {['❤️', '🔥', '✨', '😂', '👍'].map((em) => (
                                  <button
                                    key={em}
                                    type="button"
                                    onClick={() => toggleReaction(msg.id, em)}
                                    className="text-sm hover:scale-125 transition-transform cursor-pointer px-0.5"
                                  >
                                    {em}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Timestamp & Read Receipt */}
                        <div className="flex items-center gap-1 mt-0.5 px-1 text-[10px] text-[#111318]/55">
                          <span>{msg.time}</span>
                          {isMe &&
                            (msg.status === 'read' ? (
                              <CheckCheck className="w-3 h-3 text-[#1E4D8C]" />
                            ) : (
                              <Check className="w-3 h-3 text-[#111318]/55" />
                            ))}
                        </div>
                      </div>
                    );
                  })}

                  {typingThreadId === activeThread.id && (
                    <div className="inline-flex items-center gap-1 px-3 py-2 rounded-2xl bg-white/65 border border-white text-xs text-[#111318]/75">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4B368A] animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4B368A] animate-bounce [animation-delay:120ms]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4B368A] animate-bounce [animation-delay:240ms]" />
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Reply Banner */}
                {replyingTo && (
                  <div className="mx-3.5 mb-1.5 px-3 py-1.5 rounded-xl bg-white/65 border border-white flex items-center justify-between text-xs">
                    <div className="truncate">
                      <span className="font-bold text-[#4B368A] mr-1.5">
                        Replying to {replyingTo.sender === 'me' ? 'You' : activeThread.name}:
                      </span>
                      <span className="text-[#111318]/75">{replyingTo.text}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReplyingTo(null)}
                      aria-label="Cancel reply"
                      className="text-[#111318]/60 hover:text-[#111318] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Attachment Tray */}
                {attachMenuOpen && (
                  <div className="mx-3.5 mb-2 p-2.5 rounded-2xl bg-white/75 border border-white space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#111318]/75">
                      <span>Quick Attach Photo / Video</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="text-[#1E4D8C] hover:underline cursor-pointer"
                        >
                          Upload File
                        </button>
                        <button
                          type="button"
                          onClick={onOpenCamera}
                          className="text-[#4B368A] hover:underline cursor-pointer"
                        >
                          Open Camera
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {SAMPLE_MEDIA_GALLERY.map((media) => (
                        <button
                          key={media.label}
                          type="button"
                          onClick={() => {
                            sendRichMessage(activeThread.id, {
                              text: media.label,
                              attachment: media,
                            });
                            setAttachMenuOpen(false);
                          }}
                          className="relative h-14 rounded-xl overflow-hidden border border-white cursor-pointer group"
                        >
                          <img
                            src={media.url}
                            alt={media.label}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </button>
                      ))}
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,video/*"
                      onChange={handleUploadFile}
                      className="hidden"
                    />
                  </div>
                )}

                {/* Message Composer Bar */}
                <form
                  onSubmit={handleSubmitMessage}
                  className="p-3 border-t border-white/65 bg-white/30 flex items-center gap-2"
                >
                  <button
                    type="button"
                    onClick={() => setAttachMenuOpen((v) => !v)}
                    aria-label="Attach photo or video"
                    className="w-9 h-9 rounded-full bg-white/60 hover:bg-white/85 border border-white flex items-center justify-center text-[#111318] cursor-pointer shrink-0"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>

                  {isRecordingVoice ? (
                    <div className="flex-1 h-10 px-3.5 rounded-full bg-[#FFB6D5]/55 border border-white flex items-center justify-between text-xs font-bold text-[#111318]">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#BE123C] animate-pulse" />
                        <span>Recording 0:{String(recordingSeconds).padStart(2, '0')}</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setIsRecordingVoice(false)}
                          className="text-[#111318]/70 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSendVoiceNote}
                          className="px-2.5 py-1 rounded-full bg-[#111318] text-[#F5F4F2] cursor-pointer"
                        >
                          Send
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <input
                        type="text"
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder={`Message ${activeThread.name}...`}
                        className="flex-1 h-10 px-4 rounded-full bg-white/65 border border-white text-xs sm:text-sm text-[#111318] placeholder:text-[#111318]/45 focus:outline-none focus:ring-2 focus:ring-[#9BE7FF]"
                      />
                      <button
                        type="button"
                        onClick={() => setIsRecordingVoice(true)}
                        aria-label="Record voice message"
                        className="w-9 h-9 rounded-full bg-white/60 hover:bg-white/85 border border-white flex items-center justify-center text-[#111318] cursor-pointer shrink-0"
                      >
                        <Mic className="w-4 h-4" />
                      </button>
                    </>
                  )}

                  <button
                    type="submit"
                    aria-label="Send message"
                    className="w-10 h-10 rounded-full iridescent-pill-active flex items-center justify-center text-[#111318] cursor-pointer shrink-0 transition-transform active:scale-95"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            ) : null}
          </section>
        </div>
      </div>

      {/* MODAL: CREATE / EDIT MY NOTE (24h auto-expire) */}
      {myNoteComposerOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1B2542]/65 backdrop-blur-lg flex items-center justify-center p-4"
          onClick={() => setMyNoteComposerOpen(false)}
        >
          <form
            onSubmit={saveMyNote}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[28px] border border-white/85 p-5 space-y-4 text-[#111318] shadow-2xl"
            style={glassPanelStyle}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold">Share a 24h Note</h3>
                <p className="text-[11px] text-[#111318]/65">Expires automatically after 24 hours</p>
              </div>
              <button
                type="button"
                onClick={() => setMyNoteComposerOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-white/65 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              maxLength={60}
              value={noteDraftText}
              onChange={(e) => setNoteDraftText(e.target.value)}
              placeholder="What’s your vibe right now? (max 60 chars)"
              className="w-full h-11 px-4 rounded-2xl bg-white/70 border border-white text-sm text-[#111318] placeholder:text-[#111318]/45 focus:outline-none"
            />

            <div className="flex items-center gap-2 px-3.5 h-10 rounded-2xl bg-white/60 border border-white">
              <Music className="w-4 h-4 text-[#4B368A]" />
              <input
                type="text"
                value={noteDraftSong}
                onChange={(e) => setNoteDraftSong(e.target.value)}
                placeholder="Add a song (optional)"
                className="w-full bg-transparent text-xs text-[#111318] placeholder:text-[#111318]/45 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['Chill', 'Golden Hour', 'Studying', 'Roadtrip', 'Fest Mode'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setNoteDraftMood(m)}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    noteDraftMood === m
                      ? 'iridescent-pill-active text-[#111318]'
                      : 'bg-white/55 text-[#111318]/80'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-1">
              {myNote && (
                <button
                  type="button"
                  onClick={() => {
                    setMyNote(null);
                    setMyNoteComposerOpen(false);
                  }}
                  className="px-4 py-2.5 rounded-full bg-white/75 text-xs font-bold text-[#9F1239] cursor-pointer"
                >
                  Delete Note
                </button>
              )}
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-full iridescent-pill-active text-xs font-bold text-[#111318] cursor-pointer"
              >
                {myNote ? 'Update Note' : 'Post Note'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: VIEW & REPLY TO FRIEND'S NOTE */}
      {activeFriendNote && (
        <div
          className="fixed inset-0 z-50 bg-[#1B2542]/65 backdrop-blur-lg flex items-center justify-center p-4"
          onClick={() => setActiveFriendNote(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[28px] border border-white/85 p-5 space-y-4 text-[#111318] shadow-2xl"
            style={glassPanelStyle}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={activeFriendNote.avatar}
                  alt={activeFriendNote.name}
                  className="w-11 h-11 rounded-full object-cover ring-2 ring-white"
                />
                <div>
                  <h3 className="font-display text-lg font-bold">{activeFriendNote.name}’s Note</h3>
                  <p className="text-[11px] text-[#111318]/65">
                    Posted {activeFriendNote.postedLabel} · Expires in 24h
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveFriendNote(null)}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-white/65 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-white/70 border border-white space-y-1.5">
              <p className="text-base font-bold text-[#111318]">“{activeFriendNote.text}”</p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B368A] font-semibold">
                {activeFriendNote.song && (
                  <span className="inline-flex items-center gap-1">
                    <Music className="w-3.5 h-3.5" />
                    {activeFriendNote.song}
                  </span>
                )}
                {activeFriendNote.mood && (
                  <span className="px-2 py-0.5 rounded-full bg-[#C8A9FF]/35 text-[#111318] text-[11px]">
                    {activeFriendNote.mood}
                  </span>
                )}
              </div>
            </div>

            <form onSubmit={handleReplyToFriendNote} className="flex items-center gap-2">
              <input
                type="text"
                value={noteReplyText}
                onChange={(e) => setNoteReplyText(e.target.value)}
                placeholder={`Reply to ${activeFriendNote.name}...`}
                className="flex-1 h-10 px-4 rounded-full bg-white/70 border border-white text-xs text-[#111318] placeholder:text-[#111318]/45 focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 h-10 rounded-full iridescent-pill-active text-xs font-bold text-[#111318] cursor-pointer"
              >
                Reply
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: FRIEND LOCATION DETAILS & PRIVACY */}
      {selectedFriendLoc && (
        <div
          className="fixed inset-0 z-50 bg-[#1B2542]/65 backdrop-blur-lg flex items-center justify-center p-4"
          onClick={() => setSelectedFriendLoc(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[28px] border border-white/85 p-5 space-y-4 text-[#111318] shadow-2xl"
            style={glassPanelStyle}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={selectedFriendLoc.avatar}
                  alt={selectedFriendLoc.name}
                  className="w-11 h-11 rounded-full object-cover ring-2 ring-white"
                />
                <div>
                  <h3 className="font-display text-lg font-bold">{selectedFriendLoc.name}</h3>
                  <p className="text-xs text-[#1E4D8C] font-semibold">
                    {selectedFriendLoc.area} · Updated {selectedFriendLoc.updatedAgo} ago
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFriendLoc(null)}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-white/65 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/65 border border-white text-xs space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
                <span>Opt-in Approximate Location</span>
              </div>
              <p className="text-[#111318]/75">{selectedFriendLoc.statusNote}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const target = threads.find(
                    (t) => t.name.toLowerCase() === selectedFriendLoc.name.toLowerCase()
                  );
                  setSelectedFriendLoc(null);
                  if (target) openConversation(target.id);
                }}
                className="flex-1 py-2.5 rounded-full iridescent-pill-active text-xs font-bold text-[#111318] cursor-pointer"
              >
                Message {selectedFriendLoc.name}
              </button>
              <button
                type="button"
                onClick={() => {
                  setGhostMode((g) => !g);
                }}
                className="px-4 py-2.5 rounded-full bg-white/75 text-xs font-bold text-[#111318] cursor-pointer"
              >
                {ghostMode ? 'Exit Ghost Mode' : 'Pause My Location'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: NEW CHAT / CREATE GROUP (COMPOSE) */}
      {composeOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1B2542]/65 backdrop-blur-lg flex items-center justify-center p-4"
          onClick={() => setComposeOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[28px] border border-white/85 p-5 space-y-4 text-[#111318] shadow-2xl"
            style={glassPanelStyle}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">New Conversation</h3>
              <button
                type="button"
                onClick={() => setComposeOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-white/65 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setComposeMode('dm')}
                className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  composeMode === 'dm' ? 'iridescent-pill-active' : 'bg-white/55'
                }`}
              >
                Direct Chat
              </button>
              <button
                type="button"
                onClick={() => setComposeMode('group')}
                className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  composeMode === 'group' ? 'iridescent-pill-active' : 'bg-white/55'
                }`}
              >
                Create Group
              </button>
            </div>

            <div className="flex items-center gap-2 px-3.5 h-10 rounded-2xl bg-white/70 border border-white">
              <Search className="w-4 h-4 text-[#111318]/55" />
              <input
                type="text"
                value={composeQuery}
                onChange={(e) => setComposeQuery(e.target.value)}
                placeholder="Search people..."
                className="w-full bg-transparent text-xs text-[#111318] placeholder:text-[#111318]/45 focus:outline-none"
              />
            </div>

            {composeMode === 'group' && (
              <input
                type="text"
                value={groupNameDraft}
                onChange={(e) => setGroupNameDraft(e.target.value)}
                placeholder="Group name (e.g. Pune Photo Walk)"
                className="w-full h-10 px-3.5 rounded-2xl bg-white/70 border border-white text-xs text-[#111318] placeholder:text-[#111318]/45 focus:outline-none"
              />
            )}

            <div className="space-y-2 max-h-56 overflow-y-auto no-scrollbar">
              {INITIAL_PEOPLE_DIRECTORY.filter(
                (p) =>
                  p.name.toLowerCase().includes(composeQuery.toLowerCase()) ||
                  p.handle.toLowerCase().includes(composeQuery.toLowerCase())
              ).map((person) => {
                const picked = groupSelectedIds.includes(person.id);
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => {
                      if (composeMode === 'dm') {
                        startNewDM(person);
                      } else {
                        setGroupSelectedIds((prev) =>
                          prev.includes(person.id)
                            ? prev.filter((x) => x !== person.id)
                            : [...prev, person.id]
                        );
                      }
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-2xl bg-white/55 hover:bg-white/80 border border-white/80 cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-3">
                      <img src={person.avatar} alt={person.name} className="w-10 h-10 rounded-full object-cover" />
                      <div>
                        <div className="text-xs font-bold">{person.name}</div>
                        <div className="text-[11px] text-[#111318]/65">{person.handle}</div>
                      </div>
                    </div>
                    {composeMode === 'dm' ? (
                      <ArrowRight className="w-4 h-4 text-[#4B368A]" />
                    ) : (
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                          picked ? 'iridescent-pill-active border-white' : 'bg-white/60 border-[#111318]/25'
                        }`}
                      >
                        {picked && <Check className="w-3 h-3" />}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {composeMode === 'group' && (
              <button
                type="button"
                onClick={handleCreateGroup}
                disabled={!groupNameDraft.trim() || groupSelectedIds.length === 0}
                className="w-full py-2.5 rounded-full iridescent-pill-active text-xs font-bold text-[#111318] disabled:opacity-50 cursor-pointer"
              >
                Create Group ({groupSelectedIds.length} selected)
              </button>
            )}
          </div>
        </div>
      )}

      {/* MODAL: SHARED MEDIA GALLERY */}
      {sharedMediaOpen && activeThread && (
        <div
          className="fixed inset-0 z-50 bg-[#1B2542]/65 backdrop-blur-lg flex items-center justify-center p-4"
          onClick={() => setSharedMediaOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[28px] border border-white/85 p-5 space-y-4 text-[#111318] shadow-2xl"
            style={glassPanelStyle}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Shared Media · {activeThread.name}</h3>
              <button
                type="button"
                onClick={() => setSharedMediaOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-white/65 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 max-h-72 overflow-y-auto no-scrollbar">
              {sharedMediaList.map((m, idx) => (
                <div key={`${m.label}-${idx}`} className="relative h-32 rounded-2xl overflow-hidden border border-white">
                  <img src={m.url} alt={m.label} className="w-full h-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-[#111318]/80 to-transparent text-[#F5F4F2] text-[10px] font-semibold">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CHAT INFORMATION */}
      {chatInfoOpen && activeThread && (
        <div
          className="fixed inset-0 z-50 bg-[#1B2542]/65 backdrop-blur-lg flex items-center justify-center p-4"
          onClick={() => setChatInfoOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[28px] border border-white/85 p-5 space-y-4 text-[#111318] shadow-2xl"
            style={glassPanelStyle}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Chat Information</h3>
              <button
                type="button"
                onClick={() => setChatInfoOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-white/65 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-white/60 border border-white flex items-center gap-3">
              {activeThread.isAI ? (
                <Bot className="w-10 h-10 text-[#4B368A]" />
              ) : (
                <img
                  src={activeThread.avatar}
                  alt={activeThread.name}
                  className="w-12 h-12 rounded-full object-cover border border-white"
                />
              )}
              <div>
                <div className="font-display text-base font-bold">{activeThread.name}</div>
                <div className="text-xs text-[#111318]/70">
                  {activeThread.isGroup
                    ? `Members: ${activeThread.members?.join(', ')}`
                    : activeThread.isAI
                      ? 'Optional VybeAI Assistant · Hideable anytime'
                      : 'Iridescent Direct Thread · Prototype local state'}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => togglePinThread(activeThread.id)}
                className="w-full flex items-center justify-between px-4 py-2.5 rounded-2xl bg-white/65 hover:bg-white/85 text-xs font-bold cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  {activeThread.isPinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
                  <span>{activeThread.isPinned ? 'Unpin Conversation' : 'Pin Conversation'}</span>
                </span>
                <span>{activeThread.isPinned ? 'Pinned' : 'Off'}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleMuteThread(activeThread.id)}
                className="w-full flex items-center justify-between px-4 py-2.5 rounded-2xl bg-white/65 hover:bg-white/85 text-xs font-bold cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <BellOff className="w-4 h-4" />
                  <span>{activeThread.isMuted ? 'Unmute Notifications' : 'Mute Notifications'}</span>
                </span>
                <span>{activeThread.isMuted ? 'Muted' : 'Active'}</span>
              </button>

              {activeThread.isAI && (
                <button
                  type="button"
                  onClick={() => {
                    setShowVybeAI(false);
                    setChatInfoOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#111318] text-[#F5F4F2] text-xs font-bold cursor-pointer"
                >
                  <EyeOff className="w-4 h-4" />
                  <span>Hide VybeAI from Chats</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CHAT & AI SETTINGS */}
      {settingsModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1B2542]/65 backdrop-blur-lg flex items-center justify-center p-4"
          onClick={() => setSettingsModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[28px] border border-white/85 p-5 space-y-4 text-[#111318] shadow-2xl"
            style={glassPanelStyle}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Chat &amp; AI Settings</h3>
              <button
                type="button"
                onClick={() => setSettingsModalOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-white/65 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="p-3.5 rounded-2xl bg-white/65 border border-white flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold">Show VybeAI Assistant</div>
                  <div className="text-[11px] text-[#111318]/65">Optional AI chat thread in your list</div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowVybeAI((v) => !v)}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    showVybeAI ? 'iridescent-pill-active' : 'bg-[#111318] text-[#F5F4F2]'
                  }`}
                >
                  {showVybeAI ? 'Visible' : 'Restore'}
                </button>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/65 border border-white flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold">Location Privacy (Ghost Mode)</div>
                  <div className="text-[11px] text-[#111318]/65">Hide your location from the chat strip</div>
                </div>
                <button
                  type="button"
                  onClick={() => setGhostMode((g) => !g)}
                  className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                    !ghostMode ? 'iridescent-pill-active' : 'bg-[#111318] text-[#F5F4F2]'
                  }`}
                >
                  {ghostMode ? 'Ghost On' : 'Sharing'}
                </button>
              </div>

              <div className="p-3 rounded-2xl bg-white/45 border border-white/70 text-[11px] text-[#111318]/75 flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#4B368A] shrink-0" />
                <span>Prototype note: Messages, calls, and Notes run locally without a live backend.</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
