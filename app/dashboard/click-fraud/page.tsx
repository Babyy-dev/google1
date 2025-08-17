// app/dashboard/click-fraud/page.tsx

"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth";

export default function ClickFraudPage() {
  const { session } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [fraudData, setFraudData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customerId, setCustomerId] = useState("");

  const fetchRealFraudData = async (currentCustomerId: string) => {
    if (!session?.provider_refresh_token) {
      setError("No Google Ads connection found. Please re-authenticate.");
      setIsAnalyzing(false);
      return;
    }
    if (!currentCustomerId) {
      setError("Google Ads Customer ID is required.");
      setIsAnalyzing(false);
      return;
    }

    try {
      setIsAnalyzing(true);
      setError(null);

      const response = await fetch("/api/google-ads/fraud-detection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          refreshToken: session.provider_refresh_token,
          customerId: currentCustomerId.replace(/-/g, ""),
          // loginCustomerId has been removed
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setFraudData(data);
        localStorage.setItem("google_ads_customer_id", currentCustomerId);
        setIsConnected(true);
      } else {
        const errorData = await response.json();
        setError(
          errorData.details || errorData.error || "Failed to analyze fraud data"
        );
        setIsConnected(false);
      }
    } catch (err: any) {
      setError("A network error occurred while fetching fraud data.");
      setIsConnected(false);
    } finally {
      setIsAnalyzing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    const storedCustomerId = localStorage.getItem("google_ads_customer_id");
    if (session?.provider_refresh_token && storedCustomerId) {
      setCustomerId(storedCustomerId);
      setIsConnected(true);
      fetchRealFraudData(storedCustomerId);
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  const handleAnalyze = () => {
    fetchRealFraudData(customerId);
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100dvh-80px)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isConnected || !fraudData) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <Card className="w-full max-w-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">🛡️ Connect to Google Ads</CardTitle>
            <CardDescription>
              Enter your Google Ads Customer ID to begin fraud analysis.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="text-left">
              <label
                htmlFor="customerId"
                className="text-sm font-medium text-gray-700"
              >
                Google Ads Customer ID (e.g., 123-456-7890)
              </label>
              <Input
                id="customerId"
                placeholder="Enter your 10-digit Customer ID"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="mt-1 text-center text-lg tracking-wider"
              />
            </div>
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
            <Button
              onClick={handleAnalyze}
              disabled={!customerId || isAnalyzing}
              className="w-full bg-primary hover:bg-primary/90"
            >
              {isAnalyzing
                ? "🔍 Analyzing Account..."
                : "🚀 Analyze for Click Fraud"}
            </Button>
            <div className="text-xs text-gray-500 space-y-1">
              <p>🔒 Your credentials are encrypted and secure.</p>
              <p>📊 We use read-only access to analyze your campaign data.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {fraudData && (
        <>
          <div className="lg:col-span-3 flex justify-between items-center">
            <h1 className="text-2xl font-bold">Click Fraud Analysis</h1>
            <Button
              onClick={() => fetchRealFraudData(customerId)}
              disabled={isAnalyzing}
            >
              {isAnalyzing ? "🔄 Refreshing..." : "🔄 Refresh Data"}
            </Button>
          </div>
          <div className="lg:col-span-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {/* KpiCards will render here */}
          </div>
        </>
      )}
    </div>
  );
}
// KpiCard function remains the same
