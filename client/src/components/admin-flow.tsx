import { useState } from "react";
import { ArrowLeft, Clock, CheckCircle, XCircle, Settings, Users, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PaymentRecord, PaymentStatus, AdminUser, PaymentSettings } from "@shared/schema";
import { ThemeToggle } from "@/components/theme-toggle";
import { StatusBadge } from "@/components/status-badge";
import { PaymentReview } from "@/components/payment-review";
import { AdminSettings } from "@/components/admin-settings";
import { AdminManagement } from "@/components/admin-management";

type AdminTab = "pending" | "approved" | "rejected" | "all" | "settings" | "admins";

interface AdminFlowProps {
  onBack: () => void;
  payments: PaymentRecord[];
  admins: AdminUser[];
  onUpdateStatus: (id: string, status: PaymentStatus) => void;
  onAddAdmin: (admin: Omit<AdminUser, "id" | "joinedAt">) => void;
  onUpdatePin: (pin: string) => void;
  paymentSettings: PaymentSettings;
  onUpdatePaymentSettings: (settings: PaymentSettings) => void;
}

export function AdminFlow({
  onBack,
  payments,
  admins,
  onUpdateStatus,
  onAddAdmin,
  onUpdatePin,
  paymentSettings,
  onUpdatePaymentSettings,
}: AdminFlowProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("pending");
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(null);

  const pendingPayments = payments.filter((p) => p.status === PaymentStatus.Pending);
  const approvedPayments = payments.filter((p) => p.status === PaymentStatus.Approved);
  const rejectedPayments = payments.filter((p) => p.status === PaymentStatus.Rejected);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const handleReviewComplete = (id: string, status: PaymentStatus) => {
    onUpdateStatus(id, status);
    setSelectedPayment(null);
  };

  const PaymentCard = ({ payment }: { payment: PaymentRecord }) => (
    <Card
      className="p-4 hover-elevate active-elevate-2 cursor-pointer transition-all"
      onClick={() => setSelectedPayment(payment)}
      data-testid={`card-payment-${payment.id}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          <div className="w-16 h-20 bg-muted rounded-lg overflow-hidden flex-shrink-0">
            <img
              src={payment.slipUrl}
              alt="Payment slip"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-1">
            <p className="font-semibold text-foreground">{payment.houseNumber}</p>
            <p className="text-xs font-mono text-muted-foreground">{payment.qrRef}</p>
            <p className="text-xs text-muted-foreground">{formatTimeAgo(payment.timestamp)}</p>
          </div>
        </div>
        <StatusBadge status={payment.status} />
      </div>
    </Card>
  );

  const EmptyState = ({ icon: Icon, title, description }: { icon: any; title: string; description: string }) => (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
        <Icon className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="font-semibold text-foreground mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-xs">{description}</p>
    </div>
  );

  const renderPaymentsList = (paymentsList: PaymentRecord[], emptyIcon: any, emptyTitle: string, emptyDesc: string) => {
    if (paymentsList.length === 0) {
      return <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDesc} />;
    }
    return (
      <div className="space-y-3">
        {paymentsList.map((payment) => (
          <PaymentCard key={payment.id} payment={payment} />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-dvh bg-background flex flex-col">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b pt-safe">
        <div className="flex items-center justify-between h-14 px-4">
          <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back-admin">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-semibold text-foreground">Admin Dashboard</h1>
          <ThemeToggle />
        </div>
      </header>

      <div className="p-4 grid grid-cols-3 gap-3">
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-warning" data-testid="stat-pending">
            {pendingPayments.length}
          </div>
          <p className="text-xs text-muted-foreground">Pending</p>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-success" data-testid="stat-approved">
            {approvedPayments.length}
          </div>
          <p className="text-xs text-muted-foreground">Approved</p>
        </Card>
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold text-destructive" data-testid="stat-rejected">
            {rejectedPayments.length}
          </div>
          <p className="text-xs text-muted-foreground">Rejected</p>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as AdminTab)} className="flex-1 flex flex-col">
        <div className="px-4">
          <TabsList className="w-full grid grid-cols-6 h-10">
            <TabsTrigger value="pending" className="text-xs px-2" data-testid="tab-pending">
              <Clock className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="approved" className="text-xs px-2" data-testid="tab-approved">
              <CheckCircle className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="rejected" className="text-xs px-2" data-testid="tab-rejected">
              <XCircle className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="all" className="text-xs px-2" data-testid="tab-all">
              <Filter className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="admins" className="text-xs px-2" data-testid="tab-admins">
              <Users className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="settings" className="text-xs px-2" data-testid="tab-settings">
              <Settings className="h-4 w-4" />
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 overflow-auto no-scrollbar pb-safe">
          <TabsContent value="pending" className="p-4 mt-0">
            {renderPaymentsList(
              pendingPayments,
              Clock,
              "No pending payments",
              "All caught up! No payments awaiting review."
            )}
          </TabsContent>

          <TabsContent value="approved" className="p-4 mt-0">
            {renderPaymentsList(
              approvedPayments,
              CheckCircle,
              "No approved payments",
              "Approved payments will appear here."
            )}
          </TabsContent>

          <TabsContent value="rejected" className="p-4 mt-0">
            {renderPaymentsList(
              rejectedPayments,
              XCircle,
              "No rejected payments",
              "Rejected payments will appear here."
            )}
          </TabsContent>

          <TabsContent value="all" className="p-4 mt-0">
            {renderPaymentsList(
              payments,
              Filter,
              "No payments yet",
              "Payment records will appear here."
            )}
          </TabsContent>

          <TabsContent value="admins" className="p-4 mt-0">
            <AdminManagement admins={admins} onAddAdmin={onAddAdmin} />
          </TabsContent>

          <TabsContent value="settings" className="p-4 mt-0">
            <AdminSettings
              paymentSettings={paymentSettings}
              onUpdateSettings={onUpdatePaymentSettings}
              onUpdatePin={onUpdatePin}
            />
          </TabsContent>
        </div>
      </Tabs>

      {selectedPayment && (
        <PaymentReview
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
          onUpdateStatus={handleReviewComplete}
        />
      )}
    </div>
  );
}
