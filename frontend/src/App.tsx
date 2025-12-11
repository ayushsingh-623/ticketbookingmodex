import { Route, Routes } from 'react-router-dom';
import './App.css';
import { NavBar } from './components/NavBar';
import { AppProvider } from './context/AppContext';
import { AdminPage } from './pages/AdminPage';
import { ShowDetailPage } from './pages/ShowDetailPage';
import { ShowsPage } from './pages/ShowsPage';

function App() {
  console.log('App component rendering');
  
  try {
    return (
      <AppProvider>
        <NavBar />
        <main className="container">
          <Routes>
            <Route path="/" element={<ShowsPage />} />
            <Route path="/shows/:showId" element={<ShowDetailPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </main>
      </AppProvider>
    );
  } catch (error) {
    console.error('App render error:', error);
    return (
      <div style={{ padding: '2rem', color: 'red' }}>
        <h1>Error in App</h1>
        <pre>{String(error)}</pre>
      </div>
    );
  }
}

export default App;
