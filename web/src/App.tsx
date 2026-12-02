import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth';
import { Layout } from './components/Layout';
import { RutaProtegida } from './components/RutaProtegida';
import { Catalogo } from './pages/Catalogo';
import { Login } from './pages/Login';
import { Registro } from './pages/Registro';
import { ReservaDetalle } from './pages/ReservaDetalle';
import { ReservaForm } from './pages/ReservaForm';
import { Reservas } from './pages/Reservas';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            <Route element={<RutaProtegida />}>
              <Route path="/" element={<Reservas />} />
              <Route path="/reservas/nueva" element={<ReservaForm />} />
              <Route path="/reservas/:id" element={<ReservaDetalle />} />
              <Route path="/reservas/:id/reagendar" element={<ReservaForm />} />
            </Route>
            <Route element={<RutaProtegida rol="admin" />}>
              <Route path="/servicios" element={<Catalogo tipo="servicios" />} />
              <Route path="/profesionales" element={<Catalogo tipo="profesionales" />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
