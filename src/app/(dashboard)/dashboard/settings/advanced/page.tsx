"use client";

import DebugModeCard from "../components/DebugModeCard";
import PayloadRulesTab from "../components/PayloadRulesTab";
import RequestLimitsTab from "../components/RequestLimitsTab";

export default function SettingsAdvancedPage() {
  return (
    <div className="space-y-6">
      <DebugModeCard />
      <PayloadRulesTab />
      <RequestLimitsTab />
    </div>
  );
}
