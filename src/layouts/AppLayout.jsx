import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { getCurrentUser, updateUserPet } from '../db/auth.js';
import AuthPage from '../pages/AuthPage.jsx';
import PetSelectPage from '../pages/PetSelectPage.jsx';
import GamePage from '../pages/GamePage.jsx';

export default function AppLayout() {
  const [user, setUser] = useState(undefined);
  const [petId, setPetId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    getCurrentUser()
      .then((u) => {
        if (cancelled) return;
        setUser(u);
        if (u?.petId) setPetId(u.petId);
      })
      .catch(() => { if (!cancelled) setUser(null); });
    return () => { cancelled = true; };
  }, []);

  const handleAuthenticated = useCallback((next) => {
    setUser(next);
    if (next?.petId) {
      setPetId(next.petId);
      navigate('/play', { replace: true });
    } else {
      setPetId(null);
      navigate('/select', { replace: true });
    }
  }, [navigate]);

  const handleSelectPet = useCallback(async (id) => {
    setPetId(id);
    try {
      const updated = await updateUserPet(id);
      if (updated) setUser(updated);
    } catch {
      // diamkan
    }
  }, []);

  const handleLogout = useCallback(() => {
    setUser(null);
    setPetId(null);
    navigate('/auth', { replace: true });
  }, [navigate]);

  if (user === undefined) return null;

  return (
    <div className="app-shell">
      <Routes>
        <Route
          path="/auth"
          element={
            user
              ? <Navigate to={user.petId ? '/play' : '/select'} replace />
              : <AuthPage onAuthenticated={handleAuthenticated} />
          }
        />

        <Route
          path="/select"
          element={
            !user
              ? <Navigate to="/auth" replace />
              : user.petId
                ? <Navigate to="/play" replace />
                : <PetSelectPage
                    selectedPetId={petId}
                    onSelect={handleSelectPet}
                    onPlay={() => navigate('/play')}
                  />
          }
        />

        <Route
          path="/play"
          element={
            !user
              ? <Navigate to="/auth" replace />
              : !petId
                ? <Navigate to="/select" replace />
                : <GamePage petId={petId} user={user} onLogout={handleLogout} />
          }
        />

        <Route
          path="*"
          element={
            <Navigate
              to={user ? (user.petId ? '/play' : '/select') : '/auth'}
              replace
            />
          }
        />
      </Routes>
    </div>
  );
}