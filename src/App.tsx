/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppProvider, useApp } from './contexts/AppContext.tsx';
import { AuthProvider } from './contexts/AuthContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { SearchModal } from './components/SearchModal.tsx';
import { Footer } from './components/Footer.tsx';
import { BackToTop } from './components/BackToTop.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { EvolutionPage } from './pages/EvolutionPage.tsx';
import { EnergyLimitsPage } from './pages/EnergyLimitsPage.tsx';
import { DigitalDemandPage } from './pages/DigitalDemandPage.tsx';
import { ServerComparisonPage } from './pages/ServerComparisonPage.tsx';
import { AcceleratorsPage } from './pages/AcceleratorsPage.tsx';
import { PrintReportPage } from './pages/PrintReportPage.tsx';
import { ReferencesPage } from './pages/ReferencesPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';
import { GreenComputePage } from './pages/GreenComputePage.tsx';

const PageRouter: React.FC = () => {
  const { currentPage } = useApp();
  const isStudio = currentPage === 'admin';

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'evolution':
        return <EvolutionPage />;
      case 'energy':
        return <EnergyLimitsPage />;
      case 'demand':
        return <DigitalDemandPage />;
      case 'servers':
        return <ServerComparisonPage />;
      case 'accelerators':
        return <AcceleratorsPage />;
      case 'green':
        return <GreenComputePage />;
      case 'report':
        return <PrintReportPage />;
      case 'references':
        return <ReferencesPage />;
      case 'admin':
        return <AdminPage />;
    }
  };

  return (
    <div
      className={
        isStudio
          ? 'flex min-h-screen flex-col bg-[#0B1016] text-[#E6EDF3]'
          : 'flex min-h-screen flex-col bg-[#F5F3EE] text-[#252B30] dark:bg-[#14181D] dark:text-[#EAE6DD]'
      }
    >
      {!isStudio && <Navbar />}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>
      {!isStudio && <Footer />}
      {!isStudio && <SearchModal />}
      {!isStudio && <BackToTop />}
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <PageRouter />
      </AppProvider>
    </AuthProvider>
  );
}
