import { useState } from 'react';
import { AmbientUniverse } from './components/AmbientUniverse';
import { BottomDock } from './components/BottomDock';
import { CameraView, CapturedMoment } from './components/CameraView';
import { ChatView } from './components/ChatView';
import { HomeView } from './components/HomeView';
import { ProfileView } from './components/ProfileView';
import { ReelsView } from './components/ReelsView';
import { ChatThread, INITIAL_CHATS, NavTab } from './data/vybeData';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [previousTab, setPreviousTab] = useState<NavTab>('home');
  const [challengePrompt, setChallengePrompt] = useState<string | undefined>(undefined);
  const [selectedReelId, setSelectedReelId] = useState<string | undefined>(undefined);
  const [capturedMoments, setCapturedMoments] = useState<CapturedMoment[]>([]);
  const [chats, setChats] = useState<ChatThread[]>(INITIAL_CHATS);

  const openCamera = (prompt?: string) => {
    if (activeTab !== 'camera') {
      setPreviousTab(activeTab);
    }
    setChallengePrompt(prompt);
    setActiveTab('camera');
  };

  const openReels = (reelId?: string) => {
    setSelectedReelId(reelId);
    setActiveTab('reels');
  };

  const handleSelectTab = (tab: NavTab) => {
    if (tab === 'camera') {
      openCamera();
      return;
    }
    setActiveTab(tab);
    if (tab === 'chat') {
      setChats((prev) => prev.map((c) => ({ ...c, unread: 0 })));
    }
  };

  const handleSendMessage = (threadId: string, text: string) => {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChats((prev) =>
      prev.map((thread) =>
        thread.id === threadId
          ? {
              ...thread,
              lastMessage: text,
              time: 'Now',
              unread: 0,
              messages: [
                ...thread.messages,
                { id: `m-${Date.now()}`, sender: 'me', text, time: now },
              ],
            }
          : thread
      )
    );
  };

  const handleReplyStory = (name: string, text: string) => {
    const target = chats.find((c) => c.name.toLowerCase() === name.toLowerCase());
    if (target) {
      handleSendMessage(target.id, `Replied to story: ${text}`);
    }
  };

  const unreadTotal = chats.reduce((sum, c) => sum + c.unread, 0);

  return (
    <div className="relative min-h-screen text-[#F5F4F2]">
      <AmbientUniverse />

      {activeTab === 'home' && (
        <HomeView
          onOpenCamera={openCamera}
          onOpenReels={openReels}
          onReplyStory={handleReplyStory}
          challengeEntriesCount={
            capturedMoments.filter((m) => m.prompt === 'Prism & Golden Hour').length
          }
        />
      )}

      {activeTab === 'chat' && (
        <ChatView
          threads={chats}
          onSendMessage={handleSendMessage}
          onOpenCamera={() => openCamera()}
        />
      )}

      {activeTab === 'reels' && (
        <ReelsView onOpenCamera={() => openCamera()} initialReelId={selectedReelId} />
      )}

      {activeTab === 'profile' && (
        <ProfileView capturedMoments={capturedMoments} onOpenCamera={() => openCamera()} />
      )}

      {activeTab === 'camera' && (
        <CameraView
          onBack={() => {
            setChallengePrompt(undefined);
            setActiveTab(previousTab === 'camera' ? 'home' : previousTab);
          }}
          challengePrompt={challengePrompt}
          capturedMoments={capturedMoments}
          onCaptureMoment={(moment) => setCapturedMoments((prev) => [moment, ...prev])}
        />
      )}

      {activeTab !== 'camera' && (
        <BottomDock
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          unreadChats={unreadTotal}
        />
      )}
    </div>
  );
}

export default App;
