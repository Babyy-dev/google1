// app/api/google-ads/fraud-detection/route.ts

import { NextRequest, NextResponse } from "next/server";
import GoogleAdsService from "@/lib/google-ads";
import { config } from "@/lib/config";

function generateRecommendations(alerts: any[], budgetData: any[]): string[] {
  const recommendations: string[] = [];
  if (alerts.some((alert) => alert.type === "bot_pattern")) {
    recommendations.push(
      "Unusual click spikes detected. Review traffic sources and consider implementing IP exclusions."
    );
  }
  if (budgetData.some((c) => c.burn_rate > 90)) {
    recommendations.push(
      "A campaign has a high budget burn rate. Monitor its performance closely."
    );
  }
  if (recommendations.length === 0) {
    recommendations.push(
      "Campaigns appear healthy. Continue monitoring for anomalies."
    );
  }
  return recommendations;
}

export async function POST(request: NextRequest) {
  if (
    !config.googleAds.clientId ||
    !config.googleAds.clientSecret ||
    !config.googleAds.developerToken
  ) {
    console.error("FATAL: Missing Google Ads credentials in .env.local");
    return NextResponse.json(
      { error: "Server Configuration Error" },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { customerId, refreshToken } = body;

    if (!customerId || !refreshToken) {
      return NextResponse.json(
        { error: "Missing required parameters" },
        { status: 400 }
      );
    }

    const googleAds = new GoogleAdsService({
      client_id: config.googleAds.clientId,
      client_secret: config.googleAds.clientSecret,
      developer_token: config.googleAds.developerToken,
    });

    await googleAds.connectToCustomer(customerId, refreshToken);

    const clickData = await googleAds.getClickPerformance("LAST_7_DAYS");
    const budgetData = await googleAds.getBudgetData();
    const fraudAlerts = googleAds.analyzeClickFraud(clickData);

    const totalClicks = clickData.reduce((sum, data) => sum + data.clicks, 0);
    const totalCost = clickData.reduce((sum, data) => sum + data.cost, 0);
    const totalConversions = clickData.reduce(
      (sum, data) => sum + data.conversions,
      0
    );
    const avgCPC = totalClicks > 0 ? totalCost / totalClicks : 0;
    const conversionRate = totalClicks > 0 ? totalConversions / totalClicks : 0;

    const highRiskAlerts = fraudAlerts.filter(
      (a) => a.severity === "high"
    ).length;
    const mediumRiskAlerts = fraudAlerts.filter(
      (a) => a.severity === "medium"
    ).length;
    let riskLevel: "low" | "medium" | "high" = "low";
    if (highRiskAlerts > 0) riskLevel = "high";
    else if (mediumRiskAlerts > 2) riskLevel = "medium";

    return NextResponse.json({
      success: true,
      analysis: {
        riskLevel,
        totalAlerts: fraudAlerts.length,
        highRiskAlerts,
        mediumRiskAlerts,
        summary: {
          totalClicks,
          totalCost: parseFloat(totalCost.toFixed(2)),
          totalConversions,
          avgCPC: parseFloat(avgCPC.toFixed(2)),
          conversionRate: parseFloat((conversionRate * 100).toFixed(2)),
        },
      },
      alerts: fraudAlerts,
      budgetData,
      recommendations: generateRecommendations(fraudAlerts, budgetData),
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Fraud Detection API Error:", error);
    let errorMessage = "An unknown error occurred.";
    if (error.message) {
      if (error.message.includes("INVALID_CUSTOMER_ID")) {
        errorMessage =
          "The Customer ID is invalid. Please check the 10-digit number.";
      } else if (error.message.includes("AuthenticationError")) {
        errorMessage =
          "Authentication failed. Please sign out and sign in again.";
      } else {
        errorMessage =
          "Could not connect to Google Ads. Please verify the Customer ID is correct and that your user has permission.";
      }
    }
    return NextResponse.json(
      { error: "Failed to analyze data", details: errorMessage },
      { status: 500 }
    );
  }
}
