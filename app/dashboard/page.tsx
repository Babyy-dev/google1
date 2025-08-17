"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LineChart } from "@/components/charts/line-chart";
import { BarChart } from "@/components/charts/bar-chart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/lib/auth"; // Import useAuth
import { Input } from "@/components/ui/input"; // Import Input

export default function DashboardPage() {
  const { session } = useAuth(); // Get session from auth context
  const searchParams = useSearchParams();
  const [isConnected, setIsConnected] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false); // State for syncing process
  const [error, setError] = useState<string | null>(null);

  // This function fetches the stats from your Supabase DB
  const fetchDashboardData = async () => {
    try {
      const response = await fetch("/api/dashboard/stats");
      if (response.ok) {
        const data = await response.json();
        setDashboardData(data);
        console.log("Dashboard data refreshed:", data);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    }
  };

  // This function triggers the backend to sync with Google Ads
  const handleSync = async () => {
    const customerId = localStorage.getItem("google_ads_customer_id");
    const loginCustomerId = localStorage.getItem(
      "google_ads_login_customer_id"
    ); // Get manager ID if it exists

    if (!session?.provider_refresh_token || !customerId) {
      setError(
        "Connection details not found. Please go to the Click Fraud page to connect your account."
      );
      return;
    }

    setIsSyncing(true);
    setError(null);

    try {
      const response = await fetch("/api/google-ads/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          refreshToken: session.provider_refresh_token,
          customerId: customerId.replace(/-/g, ""),
          loginCustomerId: loginCustomerId
            ? loginCustomerId.replace(/-/g, "")
            : undefined,
          // googleAdsAccountId is a DB field, the API will handle it
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.details || "Sync failed");
      }

      // After successful sync, refresh the dashboard data
      await fetchDashboardData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    const initDashboard = async () => {
      setLoading(true);
      const googleAdsToken = session?.provider_refresh_token;
      const storedCustomerId = localStorage.getItem("google_ads_customer_id");

      if (googleAdsToken && storedCustomerId) {
        setIsConnected(true);
        await fetchDashboardData(); // Fetch initial data
      }
      setLoading(false);
    };

    if (session) {
      initDashboard();
    }
  }, [session]);

  if (loading) {
    return (
      <div className="min-h-[calc(100dvh-80px)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle>Welcome to AdShield</CardTitle>
            <CardDescription>
              Please connect your Google Ads account on the "Click Fraud" page
              to see your data.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => (window.location.href = "/dashboard/click-fraud")}
            >
              Go to Connection Page
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Dashboard Overview</h1>
        <Button onClick={handleSync} disabled={isSyncing}>
          {isSyncing ? "🔄 Syncing with Google Ads..." : "🔄 Sync Now"}
        </Button>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        <Kpi
          title="Saved Budget"
          value={dashboardData?.stats?.savedBudget || "$0.00"}
        />
        <Kpi
          title="Blocked IPs"
          value={dashboardData?.stats?.blockedIPs || "0"}
        />
        <Kpi
          title="Keywords Blocked"
          value={dashboardData?.stats?.keywordsBlocked || "0"}
        />
        <Kpi
          title="Detection Rate"
          value={dashboardData?.stats?.detectionRate || "N/A"}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>📊 Fraud vs Valid Clicks</CardTitle>
              <CardDescription>
                Real-time click analysis and fraud detection patterns
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LineChart
                data={dashboardData?.charts?.fraudVsValid || []}
                series={[
                  {
                    key: "Valid Clicks",
                    name: "Valid Clicks",
                    color: "#10b981",
                  },
                  {
                    key: "Fraud Blocked",
                    name: "Fraud Blocked",
                    color: "#ef4444",
                  },
                ]}
                height={300}
              />
            </CardContent>
          </Card>
        </div>
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>💰 Budget Savings</CardTitle>
              <CardDescription>
                Money saved from fraud prevention
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BarChart
                data={dashboardData?.charts?.budgetSavings || []}
                series={[
                  {
                    key: "Savings",
                    name: "Budget Saved ($)",
                    color: "#f59e0b",
                  },
                ]}
                height={300}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Kpi({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardTitle className="text-3xl">{value}</CardTitle>
      </CardHeader>
    </Card>
  );
}
