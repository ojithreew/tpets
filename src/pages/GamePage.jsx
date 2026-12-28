import { useEffect, useState } from 'react';
import PhaserCanvas from '../components/PhaserCanvas.jsx';
import CameraPage from './CameraPage.jsx';
import LeaderboardPage from './LeaderboardPage.jsx';
import ChatPage from './ChatPage.jsx';
import BottomDock from '../components/BottomDock.jsx';
import { logout } from '../db/auth.js';
import { savePhoto } from '../db/photos.js';

export default function GamePage({ petId, user, onLogout }) {
  const [panel, setPanel] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  useEffect(() => {
    const open = (e) => {
      const value = e.detail?.photo || '';
      if (value) savePhoto(value);
      setPhoto(value);
      setCameraOpen(true);
    };
    const openAlbum = () => {
      setPhoto(null);
      setCameraOpen(true);
    };
    window.addEventListener('open-camera', open);
    window.addEventListener('open-album', openAlbum);
    return () => {
      window.removeEventListener('open-camera', open);
      window.removeEventListener('open-album', openAlbum);
    };
  }, []);

  if (cameraOpen) {
    return (
      <main className="fixed inset-0 bg-[#1a1a1a] overflow-hidden">
        <PhaserCanvas petId={petId} user={user} />
        <CameraPage photo={photo} onBack={() => { setCameraOpen(false); setPhoto(null); }} />
      </main>
    );
  }

  if (panel === 'top') {
    return <LeaderboardPage user={user} onBack={() => setPanel(null)} />;
  }

  if (panel === 'chat') {
    return <ChatPage user={user} onBack={() => setPanel(null)} />;
  }

  return (
    <main className="fixed inset-0 bg-[#1a1a1a] overflow-hidden">
      <PhaserCanvas petId={petId} user={user} />
      <BottomDock
        active="home"
        onNavigate={setPanel}
        onExit={async () => {
          await logout();
          onLogout();
        }}
      />
    </main>
  );
}