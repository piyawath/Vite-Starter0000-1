import { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { HomePage } from "@/pages/home";
import { UserLogin } from "@/components/user-login";
import { AdminLogin } from "@/components/admin-login";
import { UserFlow } from "@/components/user-flow";
import { AdminFlow } from "@/components/admin-flow";
import { 
  AppView, 
  PaymentRecord, 
  PaymentStatus, 
  AdminUser, 
  PaymentSettings 
} from "@shared/schema";

const MOCK_PAYMENTS: PaymentRecord[] = [
  {
    id: "1",
    houseNumber: "House 1",
    qrRef: "REF-839210",
    slipUrl: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=300&h=400&fit=crop",
    status: PaymentStatus.Pending,
    timestamp: Date.now() - 3600000,
  },
  {
    id: "2",
    houseNumber: "House 3",
    qrRef: "REF-123456",
    slipUrl: "https://images.unsplash.com/photo-1554224154-22dec7ec8818?w=300&h=400&fit=crop",
    status: PaymentStatus.Approved,
    timestamp: Date.now() - 86400000,
  },
  {
    id: "3",
    houseNumber: "House 7",
    qrRef: "REF-789012",
    slipUrl: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=300&h=400&fit=crop",
    status: PaymentStatus.Pending,
    timestamp: Date.now() - 7200000,
  },
  {
    id: "4",
    houseNumber: "House 15",
    qrRef: "REF-456789",
    slipUrl: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=300&h=400&fit=crop",
    status: PaymentStatus.Rejected,
    timestamp: Date.now() - 172800000,
  },
];

const MOCK_ADMINS: AdminUser[] = [
  {
    id: "1",
    name: "System Administrator",
    email: "admin@smartpay.com",
    role: "Super Admin",
    joinedAt: Date.now() - 30 * 24 * 60 * 60 * 1000,
  },
];

function App() {
  const [currentView, setCurrentView] = useState<AppView>(AppView.Home);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showUserLogin, setShowUserLogin] = useState(false);

  const [payments, setPayments] = useState<PaymentRecord[]>(MOCK_PAYMENTS);
  const [admins, setAdmins] = useState<AdminUser[]>(MOCK_ADMINS);

  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({
    qrData: "PromptPay-0123456789",
    qrImageUrl: undefined,
    bankName: "Siam Commercial Bank (SCB)",
    accountNo: "123-456-7890",
    adminContactName: "Juristic Office",
    adminContactPhone: "02-123-4567",
  });

  const [adminPin, setAdminPin] = useState("1234");
  const [userHouse, setUserHouse] = useState<string>("");

  const handleUserSubmit = (record: PaymentRecord) => {
    setPayments([record, ...payments]);
  };

  const handleStatusUpdate = (id: string, status: PaymentStatus) => {
    setPayments(payments.map((p) => (p.id === id ? { ...p, status } : p)));
  };

  const handleAddAdmin = (newAdmin: Omit<AdminUser, "id" | "joinedAt">) => {
    const admin: AdminUser = {
      ...newAdmin,
      id: crypto.randomUUID(),
      joinedAt: Date.now(),
    };
    setAdmins([...admins, admin]);
  };

  const handleAdminClick = () => {
    setShowAdminLogin(true);
  };

  const handleUserClick = () => {
    setShowUserLogin(true);
  };

  const handleAdminLoginSuccess = () => {
    setShowAdminLogin(false);
    setCurrentView(AppView.Admin);
  };

  const handleUserLoginSuccess = (house: string) => {
    setUserHouse(house);
    setShowUserLogin(false);
    setCurrentView(AppView.User);
  };

  const handleBackToHome = () => {
    setCurrentView(AppView.Home);
    setUserHouse("");
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="smartpay-theme">
        <TooltipProvider>
          <div className="min-h-dvh">
            {currentView === AppView.Home && (
              <HomePage onUserClick={handleUserClick} onAdminClick={handleAdminClick} />
            )}

            {currentView === AppView.User && (
              <UserFlow
                onBack={handleBackToHome}
                onSubmit={handleUserSubmit}
                initialHouse={userHouse}
                paymentSettings={paymentSettings}
              />
            )}

            {currentView === AppView.Admin && (
              <AdminFlow
                onBack={handleBackToHome}
                payments={payments}
                admins={admins}
                onUpdateStatus={handleStatusUpdate}
                onAddAdmin={handleAddAdmin}
                onUpdatePin={setAdminPin}
                paymentSettings={paymentSettings}
                onUpdatePaymentSettings={setPaymentSettings}
              />
            )}

            {showAdminLogin && (
              <AdminLogin
                onLogin={handleAdminLoginSuccess}
                onCancel={() => setShowAdminLogin(false)}
                correctPin={adminPin}
              />
            )}

            {showUserLogin && (
              <UserLogin
                onLogin={handleUserLoginSuccess}
                onCancel={() => setShowUserLogin(false)}
              />
            )}
          </div>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
