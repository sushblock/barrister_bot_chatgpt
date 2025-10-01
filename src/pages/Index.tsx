import { Calendar, Bell, FileText, Users, Clock, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTodaysHearings, useUpcomingHearings } from "@/hooks/use-hearings";
import { usePendingAlerts } from "@/hooks/use-alerts";
import { useActiveMatters } from "@/hooks/use-matters";

const Index = () => {
  // Fetch live data from Supabase
  const { data: todayHearings, isLoading: hearingsLoading } = useTodaysHearings();
  const { data: upcomingHearings } = useUpcomingHearings(7);
  const { data: pendingAlerts } = usePendingAlerts();
  const { data: activeMatters } = useActiveMatters();

  const stats = [
    { label: "Today's Hearings", value: todayHearings?.length.toString() || "0", icon: Calendar, color: "text-primary" },
    { label: "Active Matters", value: activeMatters?.length.toString() || "0", icon: FileText, color: "text-success" },
    { label: "Pending Alerts", value: pendingAlerts?.length.toString() || "0", icon: Bell, color: "text-warning" },
    { label: "Upcoming This Week", value: upcomingHearings?.length.toString() || "0", icon: Clock, color: "text-muted-foreground" },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "urgent":
        return "bg-destructive text-destructive-foreground";
      case "scheduled":
        return "bg-success text-success-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Court Alerts & Diary</h1>
            <p className="text-sm text-muted-foreground">Professional Case Management for Indian Advocates</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <Bell className="h-4 w-4 mr-2" />
              Alerts
            </Button>
            <Button variant="default" size="sm">
              <Users className="h-4 w-4 mr-2" />
              Profile
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <Card key={index} className="p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                    <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                  </div>
                  <IconComponent className={`h-10 w-10 ${stat.color}`} />
                </div>
              </Card>
            );
          })}
        </div>

        {/* Today's Hearings Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-6 w-6 text-primary" />
              <h2 className="text-xl font-bold text-foreground">Today's Hearings</h2>
              <Badge variant="secondary" className="ml-2">
                {new Date().toLocaleDateString("en-IN", { 
                  weekday: "long", 
                  year: "numeric", 
                  month: "long", 
                  day: "numeric" 
                })}
              </Badge>
            </div>
            <Button variant="outline" size="sm">
              <FileText className="h-4 w-4 mr-2" />
              View Calendar
            </Button>
          </div>

          {/* Hearings List */}
          <div className="space-y-4">
            {hearingsLoading ? (
              <Card className="p-5">
                <div className="text-center text-muted-foreground">Loading today's hearings...</div>
              </Card>
            ) : todayHearings && todayHearings.length > 0 ? (
              todayHearings.map((hearing) => (
                <Card key={hearing.id} className="p-5 hover:shadow-md transition-shadow border-l-4 border-l-primary">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start gap-3 mb-2">
                        <Badge className={getStatusColor(hearing.status)}>
                          {hearing.status === "urgent" ? "URGENT" : "SCHEDULED"}
                        </Badge>
                        <div>
                          <h3 className="text-lg font-semibold text-foreground mb-1">
                            {hearing.matters.title}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {hearing.matters.case_number} • {hearing.judge}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3 text-sm">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-primary" />
                          <span className="text-foreground">{hearing.matters.court_name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-primary" />
                          <span className="font-semibold text-foreground">
                            {hearing.hearing_time ? new Date(`2000-01-01T${hearing.hearing_time}`).toLocaleTimeString('en-IN', { 
                              hour: '2-digit', 
                              minute: '2-digit',
                              hour12: true 
                            }) : 'Time TBD'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 text-primary" />
                          <span className="text-foreground">{hearing.courtroom || 'Courtroom TBD'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Button variant="default" size="sm" className="w-full md:w-auto">
                        View Details
                      </Button>
                      <Button variant="outline" size="sm" className="w-full md:w-auto">
                        Add Notes
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <Card className="p-8 text-center">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No Hearings Today</h3>
                <p className="text-sm text-muted-foreground">You have no scheduled hearings for today.</p>
              </Card>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <Card className="p-6 bg-card-elevated">
          <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
              <FileText className="h-6 w-6" />
              <span className="text-sm">New Matter</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
              <Calendar className="h-6 w-6" />
              <span className="text-sm">Schedule Hearing</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
              <Bell className="h-6 w-6" />
              <span className="text-sm">Set Alert</span>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
              <Users className="h-6 w-6" />
              <span className="text-sm">Add Client</span>
            </Button>
          </div>
        </Card>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12 py-6 bg-card">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Court Alerts & Diary • Built for Indian Advocates • DPDP Compliant • Offline-First</p>
          <p className="mt-1">Version 1.0.0 (Pilot) • Data stored in Mumbai region</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
