// app/api/google-ads/reports/route.ts

import { NextRequest, NextResponse } from "next/server";
import GoogleAdsService from "@/lib/google-ads";
import { config } from "@/lib/config";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customerId, refreshToken, loginCustomerId, reportType, dateRange } =
      body;

    if (!customerId || !refreshToken) {
      return NextResponse.json(
        { error: "Missing required parameters: customerId, refreshToken" },
        { status: 400 }
      );
    }

    const googleAds = new GoogleAdsService({
      client_id: config.googleAds.clientId,
      client_secret: config.googleAds.clientSecret,
      developer_token: config.googleAds.developerToken,
    });

    await googleAds.connectToCustomer(
      customerId,
      refreshToken,
      loginCustomerId
    );

    let data;
    switch (reportType) {
      case "click_performance":
        data = await googleAds.getClickPerformance(dateRange || "LAST_7_DAYS");
        break;
      // You can add more report types here in the future
      // case 'search_terms':
      //   data = await googleAds.getSearchTermsData(dateRange || 'LAST_30_DAYS');
      //   break;
      case "budget_data":
        data = await googleAds.getBudgetData();
        break;
      default:
        return NextResponse.json(
          { error: "Invalid report type specified." },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error: any) {
    console.error("Google Ads Reports API Error:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch Google Ads data",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
