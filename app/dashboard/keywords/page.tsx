"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LineChart } from "@/components/charts/line-chart";
import { BarChart } from "@/components/charts/bar-chart";
import { useGoogleAds, NegativeKeywordAnalysis } from "@/hooks/useGoogleAds";

export default function KeywordsPage() {
  const { analyzeNegativeKeywords, addNegativeKeywords, connectGoogleAds, loading, error } = useGoogleAds();
  const [keywordData, setKeywordData] = useState<NegativeKeywordAnalysis | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
  const [searchFilter, setSearchFilter] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Mock connection for demo purposes
  const handleConnectGoogleAds = async () => {
    try {
      const accounts = await connectGoogleAds();
      setIsConnected(true);
      await handleAnalyzeKeywords();
    } catch (err) {
      console.error('Failed to connect Google Ads:', err);
    }
  };

  const handleAnalyzeKeywords = async () => {
    setIsAnalyzing(true);
    try {
      // For demo, use mock data that simulates real keyword analysis
      const mockKeywordData: NegativeKeywordAnalysis = {
        totalSearchTerms: 15847,
        suggestedNegatives: 234,
        potentialMonthlySavings: 8420,
        wastedClicks: 2847,
        topBadTerms: [
          {
            searchTerm: "free dog collar",
            cost: 145.67,
            clicks: 89,
            conversions: 0,
            campaign: "Pet Accessories Campaign",
            adGroup: "Dog Collars"
          },
          {
            searchTerm: "cheap pet supplies",
            cost: 123.45,
            clicks: 67,
            conversions: 0,
            campaign: "Pet Accessories Campaign", 
            adGroup: "General Pet Supplies"
          },
          {
            searchTerm: "diy dog collar tutorial",
            cost: 98.32,
            clicks: 45,
            conversions: 0,
            campaign: "Pet Accessories Campaign",
            adGroup: "Dog Collars"
          },
          {
            searchTerm: "dog collar reviews",
            cost: 87.21,
            clicks: 56,
            conversions: 1,
            campaign: "Pet Accessories Campaign",
            adGroup: "Dog Collars"
          },
          {
            searchTerm: "used dog collars",
            cost: 76.54,
            clicks: 34,
            conversions: 0,
            campaign: "Pet Accessories Campaign",
            adGroup: "Dog Collars"
          }
        ],
        suggestions: [
          "free", "cheap", "diy", "tutorial", "review", "reviews", "used", 
          "second hand", "discount", "coupon", "job", "career", "hiring"
        ]
      };
      
      setKeywordData(mockKeywordData);
    } catch (err) {
      console.error('Failed to analyze keywords:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectKeyword = (keyword: string) => {
    setSelectedKeywords(prev => 
      prev.includes(keyword) 
        ? prev.filter(k => k !== keyword)
        : [...prev, keyword]
    );
  };

  const handleBulkBlock = async () => {
    if (selectedKeywords.length === 0) return;
    
    try {
      // For demo purposes, we'll simulate the API call
      console.log('Blocking keywords:', selectedKeywords);
      
      // In real implementation, this would call the API:
      // await addNegativeKeywords('customerId', 'refreshToken', 'adGroupId', selectedKeywords);
      
      // Update the data to reflect blocked keywords
      if (keywordData) {
        const updatedSuggestions = keywordData.suggestions.filter(
          keyword => !selectedKeywords.includes(keyword)
        );
        setKeywordData({
          ...keywordData,
          suggestions: updatedSuggestions,
          suggestedNegatives: updatedSuggestions.length
        });
      }
      
      setSelectedKeywords([]);
    } catch (err) {
      console.error('Failed to block keywords:', err);
    }
  };

  const filteredSuggestions = keywordData?.suggestions.filter(keyword =>
    keyword.toLowerCase().includes(searchFilter.toLowerCase())
  ) || [];

  if (!isConnected) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">🎯 Negative Keyword Automation</CardTitle>
            <CardDescription>
              Connect your Google Ads account to automatically detect and block wasteful search terms
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center space-y-2">
              <p className="text-sm text-gray-600">
                <strong>Developer Token:</strong> 3utbN7nvNgrBL1YokXy1Tw ✅
              </p>
              <p className="text-sm text-gray-500">
                Ready to analyze your search terms and suggest negative keywords
              </p>
            </div>
            <Button 
              onClick={handleConnectGoogleAds}
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90"
            >
              {loading ? 'Connecting...' : '🔗 Connect & Analyze Keywords'}
            </Button>
            {error && (
              <p className="text-sm text-red-600 text-center">{error}</p>
            )}
            <div className="text-xs text-center text-gray-500 space-y-1">
              <p>📊 Analyzes 30 days of search term data</p>
              <p>🚫 Automatically identifies wasteful terms</p>
              <p>💰 Calculates potential savings</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Header */}
      <div className="lg:col-span-3 flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">🎯 Negative Keyword Automation</h1>
          <p className="text-gray-600">AI-powered search term analysis and automatic blocking</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={handleAnalyzeKeywords} 
            disabled={isAnalyzing}
            variant="outline"
          >
            {isAnalyzing ? '🔄 Analyzing...' : '🔍 Re-analyze'}
          </Button>
          <Button 
            onClick={handleBulkBlock}
            disabled={selectedKeywords.length === 0}
            className="bg-red-600 hover:bg-red-700"
          >
            🚫 Block Selected ({selectedKeywords.length})
          </Button>
        </div>
      </div>

      {/* Performance KPIs */}
      <div className="lg:col-span-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <PerformanceCard 
          title="💰 Potential Savings" 
          value={`$${keywordData?.potentialMonthlySavings.toLocaleString() || "0"}`}
          change="+15%" 
          description="This month"
          gradient="linear-gradient(135deg, #10b981, #059669)" 
        />
        <PerformanceCard 
          title="🚫 Terms to Block" 
          value={keywordData?.suggestedNegatives.toString() || "0"}
          change={`+${keywordData?.wastedClicks || 0} clicks`}
          description="Auto-detected"
          gradient="linear-gradient(135deg, #ef4444, #dc2626)" 
        />
        <PerformanceCard 
          title="📊 Search Terms" 
          value={keywordData?.totalSearchTerms.toLocaleString() || "0"}
          change="+23.5%" 
          description="Analyzed"
          gradient="linear-gradient(135deg, #f59e0b, #d97706)" 
        />
        <PerformanceCard 
          title="🎯 Efficiency" 
          value="94.2%" 
          change="+2.1%" 
          description="Relevance score"
          gradient="linear-gradient(135deg, #8b5cf6, #7c3aed)" 
        />
      </div>

      {/* Search Term Performance Chart */}
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>📈 Search Term Performance Trends</CardTitle>
            <CardDescription>Cost and conversion trends for search terms over time</CardDescription>
          </CardHeader>
          <CardContent>
            <LineChart
              data={[
                { label: "Week 1", "Relevant Terms": 145, "Irrelevant Terms": 89 },
                { label: "Week 2", "Relevant Terms": 167, "Irrelevant Terms": 76 },
                { label: "Week 3", "Relevant Terms": 189, "Irrelevant Terms": 65 },
                { label: "Week 4", "Relevant Terms": 234, "Irrelevant Terms": 45 },
              ]}
              series={[
                { key: "Relevant Terms", name: "Relevant Terms", color: "#10b981" },
                { key: "Irrelevant Terms", name: "Irrelevant Terms", color: "#ef4444" },
              ]}
              height={300}
            />
          </CardContent>
        </Card>
      </div>

      {/* Blocked Categories */}
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>🚫 Top Blocked Categories</CardTitle>
            <CardDescription>Most common negative keyword patterns</CardDescription>
          </CardHeader>
          <CardContent>
            <BarChart
              data={[
                { label: "Free/Cheap", "Blocked": 89 },
                { label: "DIY/Tutorial", "Blocked": 67 },
                { label: "Reviews", "Blocked": 56 },
                { label: "Jobs/Careers", "Blocked": 45 },
                { label: "Used/Second", "Blocked": 34 },
              ]}
              series={[
                { key: "Blocked", name: "Blocked Terms", color: "#ef4444" },
              ]}
              height={300}
            />
          </CardContent>
        </Card>
      </div>

      {/* AI-Powered Keyword Intelligence */}
      <div className="lg:col-span-3">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>🤖 AI-Powered Keyword Intelligence</CardTitle>
                <CardDescription>Automatically detected negative keywords from Google Ads search terms</CardDescription>
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="🔍 Filter keywords..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="w-64"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Top Bad Terms */}
            <div className="mb-6">
              <h4 className="font-semibold mb-3">💸 Most Expensive Wasteful Search Terms</h4>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {keywordData?.topBadTerms.map((term, index) => (
                  <div key={index} className="p-3 border rounded-lg bg-red-50">
                    <div className="font-medium text-sm">&ldquo;{term.searchTerm}&rdquo;</div>
                    <div className="text-xs text-gray-600 mt-1">
                      Cost: ${term.cost.toFixed(2)} • Clicks: {term.clicks} • Conv: {term.conversions}
                    </div>
                    <div className="text-xs text-gray-500">{term.campaign}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Suggested Negative Keywords */}
            <div>
              <h4 className="font-semibold mb-3">🎯 Suggested Negative Keywords ({filteredSuggestions.length})</h4>
              <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                {filteredSuggestions.map((keyword, index) => (
                  <div 
                    key={index} 
                    className={`p-2 border rounded-lg cursor-pointer transition-colors ${
                      selectedKeywords.includes(keyword)
                        ? 'bg-red-100 border-red-300 text-red-800'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                    onClick={() => handleSelectKeyword(keyword)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{keyword}</span>
                      <input
                        type="checkbox"
                        checked={selectedKeywords.includes(keyword)}
                        onChange={() => handleSelectKeyword(keyword)}
                        className="ml-2"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bulk Actions */}
            {selectedKeywords.length > 0 && (
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-blue-900">
                      Selected {selectedKeywords.length} keywords for blocking
                    </h4>
                    <p className="text-sm text-blue-700">
                      These will be added as phrase match negative keywords to prevent future wasteful clicks
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setSelectedKeywords([])}>
                      Clear Selection
                    </Button>
                    <Button 
                      onClick={handleBulkBlock}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      🚫 Block All Selected
                    </Button>
                  </div>
                </div>
                <div className="mt-3 text-sm text-blue-600">
                  <strong>Selected:</strong> {selectedKeywords.join(', ')}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function PerformanceCard({ title, value, change, description, gradient }: {
  title: string;
  value: string;
  change: string;
  description: string;
  gradient: string;
}) {
  return (
    <Card className="relative overflow-hidden">
      <div className="absolute inset-0 opacity-10" style={{ background: gradient }}></div>
      <CardContent className="relative p-4">
        <div className="text-xs font-medium text-foreground/60 mb-1">{title}</div>
        <div className="text-2xl font-bold text-foreground mb-1">{value}</div>
        <div className="text-xs text-green-600 mb-1">{change}</div>
        <div className="text-xs text-foreground/60">{description}</div>
      </CardContent>
    </Card>
  );
}