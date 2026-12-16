import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Apparatus } from './components/machine/Apparatus';

export const App = () => {
  return <Apparatus />;
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
