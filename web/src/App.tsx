import { useState } from 'react';
import { Header } from './components/layout/Header/Header';
import HomePage from './components/pages/HomePage/HomePage';
import { clearStoredState, loadStoredState } from './utils/appStorage';
import './index.css';

export function App() {
  const [resetKey, setResetKey] = useState(0);
  const [hasData, setHasData] = useState(() => {
    const stored = loadStoredState();
    return Boolean(stored.text) || stored.result !== null;
  });

  const handleClearAll = () => {
    clearStoredState();
    setHasData(false);
    setResetKey((key) => key + 1);
  };

  return (
    <>
      <Header
        onLogoClick={handleClearAll}
        onClearAll={handleClearAll}
        canClear={hasData}
      />
      <HomePage key={resetKey} onHasDataChange={setHasData} />
    </>
  );
}

export default App;
