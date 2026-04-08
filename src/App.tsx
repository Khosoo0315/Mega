import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import Servers from "./pages/Servers";
import RentServer from "./pages/RentServer";
import Bans from "./pages/Bans";
import Mutes from "./pages/Mutes";
import VipPlayers from "./pages/VipPlayers";
import Skins from "./pages/Skins";
import AdminDashboard from "./pages/AdminDashboard";
import Profile from "./pages/Profile";
import Pricing from "./pages/Pricing";
import Checkout from "./pages/Checkout";
import Billing from "./pages/Billing";
import TopUp from "./pages/TopUp";
import PaymentStatus from "./pages/PaymentStatus";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/servers" element={<Servers />} />
            <Route path="/rent" element={<RentServer />} />
            <Route path="/bans" element={<Bans />} />
            <Route path="/mutes" element={<Mutes />} />
            <Route path="/vip" element={<VipPlayers />} />
            <Route path="/skins" element={<Skins />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/checkout/:productId" element={<Checkout />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/billing/status/:orderId" element={<PaymentStatus />} />
            <Route path="/topup" element={<TopUp />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
