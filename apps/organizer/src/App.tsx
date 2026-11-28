// apps/organizer/src/App.tsx
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home'; // Make sure this path is correct!

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
    </Routes>
  );
}

export default App;