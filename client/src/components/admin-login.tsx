import { useState, useRef, useEffect } from "react";
import { X, ShieldCheck, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AdminLoginProps {
  onLogin: () => void;
  onCancel: () => void;
  correctPin: string;
}

export function AdminLogin({ onLogin, onCancel, correctPin }: AdminLoginProps) {
  const [pin, setPin] = useState<string[]>(["", "", "", ""]);
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleInputChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newPin = [...pin];
    newPin[index] = value.slice(-1);
    setPin(newPin);
    setError(false);

    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }

    if (index === 3 && value) {
      const fullPin = newPin.join("");
      if (fullPin === correctPin) {
        onLogin();
      } else {
        setError(true);
        setShake(true);
        setTimeout(() => {
          setShake(false);
          setPin(["", "", "", ""]);
          inputRefs.current[0]?.focus();
        }, 500);
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !pin[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-6">
      <div
        className={`bg-card w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 ${
          shake ? "animate-shake" : ""
        }`}
        style={{
          animation: shake ? "shake 0.5s ease-in-out" : undefined,
        }}
      >
        <style>{`
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
            20%, 40%, 60%, 80% { transform: translateX(5px); }
          }
        `}</style>
        
        <div className="p-6 pb-4">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-900/30 rounded-full flex items-center justify-center">
                <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-foreground">Admin Login</h2>
                <p className="text-xs text-muted-foreground">Enter your 4-digit PIN</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onCancel}
              data-testid="button-close-admin-login"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="space-y-6">
            <div className="flex justify-center gap-3">
              {pin.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => { inputRefs.current[index] = el; }}
                  type="password"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleInputChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className={`w-14 h-14 text-center text-2xl font-bold rounded-xl border-2 bg-background transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                    error
                      ? "border-destructive focus:ring-destructive"
                      : "border-border focus:border-primary focus:ring-primary"
                  }`}
                  data-testid={`input-pin-${index + 1}`}
                />
              ))}
            </div>

            {error && (
              <div className="flex items-center justify-center gap-2 text-destructive text-sm animate-in fade-in duration-200">
                <AlertCircle className="h-4 w-4" />
                <span>Incorrect PIN. Please try again.</span>
              </div>
            )}

            <p className="text-center text-xs text-muted-foreground">
              Default PIN: 1234
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
