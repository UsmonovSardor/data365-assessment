import { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { isVaultSetup, checkMasterPassword } from './utils/storage';
import LockScreen from './pages/LockScreen';
import Vault from './pages/Vault';
import AddEdit from './pages/AddEdit';
import Settings from './pages/Settings';

export const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

const G = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #080b12; color: #e2e8f0; }
  input, select, button, textarea { font-family: inherit; }
  ::-webkit-scrollbar { width: 5px; } ::-webkit-scrollbar-track { background: #0d1117; }
  ::-webkit-scrollbar-thumb { background: #21262d; border-radius: 3px; }
`;

export default function App() {
  const [masterPw, setMasterPw] = useState(null);
  const [setup, setSetup] = useState(isVaultSetup());
  const [autoLockTimer, setAutoLockTimer] = useState(null);

  const AUTO_LOCK_MS = 15 * 60 * 1000; // 15 minutes

  const resetTimer = () => {
    clearTimeout(autoLockTimer);
    const t = setTimeout(() => setMasterPw(null), AUTO_LOCK_MS);
    setAutoLockTimer(t);
  };

  useEffect(() => {
    if (masterPw) {
      resetTimer();
      const events = ['mousemove', 'keydown', 'click'];
      events.forEach(e => window.addEventListener(e, resetTimer));
      return () => {
        events.forEach(e => window.removeEventListener(e, resetTimer));
        clearTimeout(autoLockTimer);
      };
    }
  }, [masterPw]);

  const unlock = (pw) => { setMasterPw(pw); };
  const lock = () => { setMasterPw(null); clearTimeout(autoLockTimer); };
  const onSetup = () => setSetup(true);

  const auth = { masterPw, unlock, lock, setup, onSetup };

  return (
    <AuthCtx.Provider value={auth}>
      <style>{G}</style>
      <BrowserRouter>
        {!masterPw ? (
          <LockScreen />
        ) : (
          <Routes>
            <Route path="/" element={<Vault />} />
            <Route path="/add" element={<AddEdit />} />
            <Route path="/edit/:id" element={<AddEdit />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        )}
      </BrowserRouter>
    </AuthCtx.Provider>
  );
}
