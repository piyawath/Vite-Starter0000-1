import { useState, useRef } from "react";
import { ArrowLeft, Copy, Check, Upload, Camera, X, CheckCircle, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { PaymentSettings, PaymentRecord, PaymentStatus, generateQrRef } from "@shared/schema";
import { ThemeToggle } from "@/components/theme-toggle";

type UserStep = "qr" | "upload" | "success";

interface UserFlowProps {
  onBack: () => void;
  onSubmit: (record: PaymentRecord) => void;
  initialHouse: string;
  paymentSettings: PaymentSettings;
}

export function UserFlow({ onBack, onSubmit, initialHouse, paymentSettings }: UserFlowProps) {
  const [step, setStep] = useState<UserStep>("qr");
  const [qrRef] = useState(() => generateQrRef());
  const [copied, setCopied] = useState(false);
  const [slipPreview, setSlipPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast({
      title: "Copied!",
      description: "Account number copied to clipboard",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSlipPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!slipPreview) return;

    setIsUploading(true);
    
    await new Promise(resolve => setTimeout(resolve, 1000));

    const record: PaymentRecord = {
      id: crypto.randomUUID(),
      houseNumber: initialHouse,
      qrRef: qrRef,
      slipUrl: slipPreview,
      status: PaymentStatus.Pending,
      timestamp: Date.now(),
    };

    onSubmit(record);
    setIsUploading(false);
    setStep("success");
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-dvh bg-background flex flex-col">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b pt-safe">
        <div className="flex items-center justify-between h-14 px-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={step === "success" ? onBack : step === "upload" ? () => setStep("qr") : onBack}
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-semibold text-foreground">
            {step === "qr" && "Payment"}
            {step === "upload" && "Upload Slip"}
            {step === "success" && "Success"}
          </h1>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 p-6 overflow-auto no-scrollbar pb-safe">
        {step === "qr" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="text-center space-y-1">
              <p className="text-sm text-muted-foreground">Payment for</p>
              <h2 className="text-xl font-bold text-foreground" data-testid="text-house-number">
                {initialHouse}
              </h2>
              <p className="text-xs text-muted-foreground">
                Reference: <span className="font-mono font-medium">{qrRef}</span>
              </p>
            </div>

            <Card className="p-6 flex flex-col items-center">
              <div className="w-64 h-64 bg-white rounded-xl flex items-center justify-center border-2 border-dashed border-border mb-4">
                {paymentSettings.qrImageUrl ? (
                  <img
                    src={paymentSettings.qrImageUrl}
                    alt="QR Code"
                    className="w-full h-full object-contain"
                    data-testid="img-qr-code"
                  />
                ) : (
                  <div className="text-center p-4">
                    <div className="w-48 h-48 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 rounded-lg flex items-center justify-center">
                      <svg viewBox="0 0 100 100" className="w-40 h-40">
                        <rect x="10" y="10" width="25" height="25" fill="currentColor" />
                        <rect x="65" y="10" width="25" height="25" fill="currentColor" />
                        <rect x="10" y="65" width="25" height="25" fill="currentColor" />
                        <rect x="40" y="10" width="5" height="5" fill="currentColor" />
                        <rect x="50" y="10" width="5" height="5" fill="currentColor" />
                        <rect x="40" y="40" width="20" height="20" fill="currentColor" />
                        <rect x="70" y="40" width="5" height="5" fill="currentColor" />
                        <rect x="80" y="45" width="5" height="5" fill="currentColor" />
                        <rect x="65" y="65" width="5" height="15" fill="currentColor" />
                        <rect x="75" y="70" width="10" height="5" fill="currentColor" />
                        <rect x="85" y="75" width="5" height="15" fill="currentColor" />
                      </svg>
                    </div>
                  </div>
                )}
              </div>

              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">Scan to pay via</p>
                <p className="font-semibold text-foreground">{paymentSettings.bankName}</p>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Account Number</p>
                  <p className="font-mono font-semibold text-lg text-foreground" data-testid="text-account-number">
                    {paymentSettings.accountNo}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleCopy(paymentSettings.accountNo)}
                  data-testid="button-copy-account"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-success" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              {paymentSettings.adminContactName && (
                <div className="mt-3 pt-3 border-t">
                  <p className="text-xs text-muted-foreground">Contact</p>
                  <p className="text-sm text-foreground">{paymentSettings.adminContactName}</p>
                  {paymentSettings.adminContactPhone && (
                    <p className="text-sm text-muted-foreground">{paymentSettings.adminContactPhone}</p>
                  )}
                </div>
              )}
            </Card>

            <Button
              className="w-full h-12 rounded-xl font-semibold"
              onClick={() => setStep("upload")}
              data-testid="button-upload-slip"
            >
              <Upload className="h-5 w-5 mr-2" />
              Upload Payment Slip
            </Button>
          </div>
        )}

        {step === "upload" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="text-center space-y-1">
              <h2 className="text-xl font-bold text-foreground">Upload Payment Slip</h2>
              <p className="text-sm text-muted-foreground">
                Take a photo or select from gallery
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFileChange}
              data-testid="input-file-upload"
            />

            {!slipPreview ? (
              <Card
                className="p-8 border-2 border-dashed border-border hover:border-primary/50 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
                data-testid="card-upload-area"
              >
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                    <Camera className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">
                      Tap to upload slip
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      JPEG, PNG up to 10MB
                    </p>
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="p-4 relative overflow-hidden">
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute top-2 right-2 z-10 rounded-full"
                  onClick={() => setSlipPreview(null)}
                  data-testid="button-remove-slip"
                >
                  <X className="h-4 w-4" />
                </Button>
                <img
                  src={slipPreview}
                  alt="Payment slip preview"
                  className="w-full h-auto rounded-lg object-contain max-h-80"
                  data-testid="img-slip-preview"
                />
              </Card>
            )}

            <div className="space-y-3">
              <Card className="p-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">House</p>
                    <p className="font-semibold text-foreground">{initialHouse}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Reference</p>
                    <p className="font-mono font-semibold text-foreground">{qrRef}</p>
                  </div>
                </div>
              </Card>

              <Button
                className="w-full h-12 rounded-xl font-semibold"
                disabled={!slipPreview || isUploading}
                onClick={handleSubmit}
                data-testid="button-submit-payment"
              >
                {isUploading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Submitting...
                  </span>
                ) : (
                  "Submit Payment"
                )}
              </Button>
            </div>
          </div>
        )}

        {step === "success" && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 animate-in fade-in zoom-in-95 duration-500">
            <div className="w-24 h-24 bg-success/10 rounded-full flex items-center justify-center">
              <CheckCircle className="h-12 w-12 text-success" />
            </div>

            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-foreground">Payment Submitted!</h2>
              <p className="text-muted-foreground max-w-xs">
                Your payment slip has been submitted for review. You will be notified once approved.
              </p>
            </div>

            <Card className="w-full p-4">
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">House</span>
                  <span className="font-semibold text-foreground">{initialHouse}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Reference</span>
                  <span className="font-mono font-semibold text-foreground">{qrRef}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Submitted</span>
                  <span className="text-foreground">{formatDate(Date.now())}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <span className="text-warning font-medium">Pending Review</span>
                </div>
              </div>
            </Card>

            <Button
              variant="outline"
              className="w-full h-12 rounded-xl font-semibold"
              onClick={onBack}
              data-testid="button-back-home"
            >
              <Home className="h-5 w-5 mr-2" />
              Back to Home
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
