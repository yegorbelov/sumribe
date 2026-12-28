import { useState } from 'react';
import { Header } from './components/layout/Header/Header';
import HomePage from './components/pages/HomePage/HomePage';
import './index.css';

export function App() {
  const [resetKey, setResetKey] = useState(0);

  return (
    <>
      <Header onLogoClick={() => setResetKey((k) => k + 1)} />
      <HomePage key={resetKey} />
    </>
  );
}

export default App;
