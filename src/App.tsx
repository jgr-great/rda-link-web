import { Routes, Route, Navigate } from "react-router-dom";
import { MainLayout } from "./components/layout/MainLayout";
import { AuthLayout } from "./components/layout/AuthLayout";
import { SettingsLayout } from "./components/layout/SettingsLayout";

// Auth pages
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { ConnectWalletPage } from "./pages/auth/ConnectWalletPage";

// DID pages
import { DIDListPage } from "./pages/did/DIDListPage";
import { DIDCreatePage } from "./pages/did/DIDCreatePage";
import { DIDDetailPage } from "./pages/did/DIDDetailPage";
import { DIDResolvePage } from "./pages/did/DIDResolvePage";
import { DIDEditPage } from "./pages/did/DIDEditPage";
import { DIDHistoryPage } from "./pages/did/DIDHistoryPage";
import { KeygenToolPage } from "./pages/did/KeygenToolPage";

// DID Upgrade pages
import {
  UpgradeHubPage,
  KYCUpgradePage,
  ExpertUpgradePage,
} from "./pages/did/upgrade";

// Node Management pages
import { NodeListPage } from "./pages/nodes/NodeListPage";
import { NodeDetailPage } from "./pages/nodes/NodeDetailPage";
import { NodeApplyPage } from "./pages/nodes/NodeApplyPage";
import { ApplicationsPage } from "./pages/nodes/ApplicationsPage";
import { ApplicationDetailPage } from "./pages/nodes/ApplicationDetailPage";

// Federation pages
import { FederationPage } from "./pages/federation/FederationPage";
import { MemberDetailPage } from "./pages/federation/MemberDetailPage";
import { VotesPage } from "./pages/federation/VotesPage";
import { VoteDetailPage } from "./pages/federation/VoteDetailPage";

// Asset pages
import { AssetListPage } from "./pages/assets/AssetListPage";
import { AssetDetailPage } from "./pages/assets/AssetDetailPage";
import { IssuerManifestPage } from "./pages/assets/IssuerManifestPage";
import { AssetRegisterPage } from "./pages/assets/AssetRegisterPage";

// Endorsement pages
import {
  EndorsementListPage,
  EndorsementDetailPage,
} from "./pages/endorsements";

// Settings pages
import { AccountPage } from "./pages/settings/AccountPage";
import { WalletsPage } from "./pages/settings/WalletsPage";
import { CapabilitiesPage } from "./pages/settings/CapabilitiesPage";

// Other pages
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";

function App() {
  return (
    <Routes>
      {/* Auth routes - no sidebar */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/connect-wallet" element={<ConnectWalletPage />} />
      </Route>

      {/* Main routes - with sidebar */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />

        {/* DID Management */}
        <Route path="/did" element={<DIDListPage />} />
        <Route path="/did/create" element={<DIDCreatePage />} />
        <Route path="/did/resolve" element={<DIDResolvePage />} />
        <Route path="/did/tools/keygen" element={<KeygenToolPage />} />
        <Route path="/did/:did" element={<DIDDetailPage />} />
        <Route path="/did/:did/edit" element={<DIDEditPage />} />
        <Route path="/did/:did/history" element={<DIDHistoryPage />} />

        {/* DID Upgrade */}
        <Route path="/did/upgrade" element={<UpgradeHubPage />} />
        <Route path="/did/upgrade/kyc" element={<KYCUpgradePage />} />
        <Route path="/did/upgrade/expert" element={<ExpertUpgradePage />} />

        {/* Node Management */}
        <Route path="/nodes" element={<NodeListPage />} />
        <Route path="/nodes/apply" element={<NodeApplyPage />} />
        <Route path="/nodes/applications" element={<ApplicationsPage />} />
        <Route
          path="/nodes/applications/:id"
          element={<ApplicationDetailPage />}
        />
        <Route path="/nodes/:did" element={<NodeDetailPage />} />

        {/* Federation Management */}
        <Route path="/federation" element={<FederationPage />} />
        <Route path="/federation/votes" element={<VotesPage />} />
        <Route path="/federation/votes/:id" element={<VoteDetailPage />} />
        <Route path="/federation/:did" element={<MemberDetailPage />} />

        {/* Assets */}
        <Route path="/assets" element={<AssetListPage />} />
        <Route path="/assets/register" element={<AssetRegisterPage />} />
        <Route path="/assets/register/:id" element={<AssetRegisterPage />} />
        <Route path="/assets/issuer/:did" element={<IssuerManifestPage />} />
        <Route path="/assets/:id" element={<AssetDetailPage />} />

        {/* Endorsements */}
        <Route path="/endorsements" element={<EndorsementListPage />} />
        <Route path="/endorsements/:id" element={<EndorsementDetailPage />} />

        {/* Settings */}
        <Route path="/settings" element={<SettingsLayout />}>
          <Route index element={<Navigate to="/settings/account" replace />} />
          <Route path="account" element={<AccountPage />} />
          <Route path="wallets" element={<WalletsPage />} />
          <Route path="capabilities" element={<CapabilitiesPage />} />
        </Route>

        {/* 404 */}
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
