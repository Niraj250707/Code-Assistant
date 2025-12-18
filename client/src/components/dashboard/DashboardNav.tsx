import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Shield, Activity } from "lucide-react";

export function DashboardNav() {
  return (
    <div className="fixed top-4 left-4 z-40 flex gap-2">
      <Link href="/">
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          <Activity className="h-4 w-4" />
          Main Dashboard
        </Button>
      </Link>
      <Link href="/soc">
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          <Shield className="h-4 w-4" />
          SOC Analyst
        </Button>
      </Link>
    </div>
  );
}
