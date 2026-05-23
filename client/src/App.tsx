import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { PrivyProvider } from "@privy-io/react-auth";
import Home from "./pages/Home";
import CreatorWallet from "./pages/CreatorWallet";
import PaymentLinks from "./pages/PaymentLinks";
import PaymentPage from "./pages/PaymentPage";
import CreatorDashboard from "./pages/CreatorDashboard";
import AdFunding from "./pages/AdFunding";
import CreatorGifting from "./pages/CreatorGifting";
import Automation from "./pages/Automation";
import MediaInfra from "./pages/MediaInfra";
import SmartContracts from "./pages/SmartContracts";
import BagsFM from "./pages/BagsFM";

function Router() {
  return (
    <Switch>
      {/* Public Landing Page */}
      <Route path="/" component={Home} />

      {/* Creator Wallet */}
      <Route path="/wallet/:username" component={CreatorWallet} />

      {/* Payment Links */}
      <Route path="/payment-links/:username" component={PaymentLinks} />
      <Route path="/pay/:username" component={PaymentPage} />
      <Route path="/gift/:username" component={PaymentPage} />

      {/* Creator Dashboard */}
      <Route path="/dashboard/:username" component={CreatorDashboard} />

      {/* Ad Funding */}
      <Route path="/campaigns/:username" component={AdFunding} />

      {/* Creator Gifting */}
      <Route path="/gifting/:username" component={CreatorGifting} />

      {/* Automation */}
      <Route path="/automation/:username" component={Automation} />

      {/* Media Infrastructure */}
      <Route path="/media/:username" component={MediaInfra} />

      {/* Smart Contracts */}
      <Route path="/contracts" component={SmartContracts} />

      {/* BagsFM Integration */}
      <Route path="/bagsfm/:username" component={BagsFM} />

      {/* 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <PrivyProvider
        appId={process.env.REACT_APP_PRIVY_APP_ID || ""}
        config={{
          appearance: {
            theme: "dark",
            accentColor: "#00D4FF",
          },
          loginMethods: ["wallet"],
          embeddedWallets: {
            ethereum: {
              createOnLogin: "users-without-wallets",
            },
            solana: {
              createOnLogin: "users-without-wallets",
            },
          },
        }}
      >
        <ThemeProvider defaultTheme="dark">
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </ThemeProvider>
      </PrivyProvider>
    </ErrorBoundary>
  );
}

export default App;
