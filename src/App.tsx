import { Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { AppProvider } from "@/contexts/AppContext";
import Layout from "@/components/Layout";
import HomePage from "@/pages/HomePage";
import ToolsPage from "@/pages/ToolsPage";
import VaultPage from "@/pages/VaultPage";
import SettingsPage from "@/pages/SettingsPage";

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light">
      <AppProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/tools" element={<ToolsPage />} />
            <Route path="/vault" element={<VaultPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </Layout>
        <Toaster position="top-right" />
      </AppProvider>
    </ThemeProvider>
  );
}

export default App;
