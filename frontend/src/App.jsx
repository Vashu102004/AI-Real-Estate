import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import PreviewActionModal from './components/common/PreviewActionModal';

import HomePage from './pages/HomePage';
import PropertiesPage from './pages/PropertiesPage';
import PropertyDetailsPage from './pages/PropertyDetailsPage';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  const [favourites, setFavourites] = useState([]);
  const [modalMode, setModalMode] = useState(null);

  const handleToggleFavourite = (propertyId) => {
    setFavourites((prev) =>
      prev.includes(propertyId)
        ? prev.filter((id) => id !== propertyId)
        : [...prev, propertyId]
    );
  };

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-surface-50 text-ink-900">

        <Navbar
          favouritesCount={favourites.length}
          onOpenAuthPreview={(mode) => setModalMode(mode)}
        />

        <div className="flex-1">
          <Routes>

            <Route
              path="/"
              element={
                <HomePage
                  favourites={favourites}
                  onToggleFavourite={handleToggleFavourite}
                  onOpenAuthPreview={(mode) => setModalMode(mode)}
                />
              }
            />

            <Route
              path="/properties"
              element={
                <PropertiesPage
                  favourites={favourites}
                  onToggleFavourite={handleToggleFavourite}
                />
              }
            />

            <Route
              path="/properties/:id"
              element={<PropertyDetailsPage />}
            />

            {/* Admin Dashboard */}
            <Route
              path="/admin/enquiries"
              element={<AdminDashboard />}
            />

            <Route
              path="*"
              element={<HomePage />}
            />

          </Routes>
        </div>

        <Footer />

        <PreviewActionModal
          mode={modalMode}
          favouritesCount={favourites.length}
          onClose={() => setModalMode(null)}
        />

      </div>
    </BrowserRouter>
  );
}