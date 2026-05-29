import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/Home'; // Move your existing grid code here
import { WatchPage } from './pages/WatchPage';

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/watch/:id" element={<WatchPage />} />
    </Routes>
  );
}

export default App