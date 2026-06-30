import "./index.css";
import { AuthProvider } from './context/AuthContext';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes
} from 'react-router-dom';

import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import Perfil from './pages/Perfil';
import Registrar from './pages/Registrar';
import GestionPeliculas from './pages/GestionPeliculas';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          <Route path="/login" element={<Login />} />
          <Route path="/registrar" element={<Registrar />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/perfil" element={<Perfil />} />
            <Route path="/gestion" element={<GestionPeliculas />} />
          </Route>

          <Route
            path="*"
            element={<Navigate to="/login" replace />}
          />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;