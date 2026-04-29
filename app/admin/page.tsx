import Link from "next/link";
import { 
  BarChart3, 
  MapPin, 
  Users, 
  ClipboardCheck, 
  ArrowRight,
  Map,
  Clock,
  CheckCircle2,
  AlertCircle,
  Activity,
  ShieldCheck,
  FileText
} from "lucide-react";

import { submitAdminReviewAction } from "@/app/actions";
import { getAdminDashboardData } from "@/lib/site-data";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AdminChatbot } from "@/components/admin/admin-chatbot";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { allPlaces, users, submissionsThisWeek, itinerariesToday, adminReview, recentActivity } = await getAdminDashboardData();
  const livePlaces = allPlaces.filter((place: any) => place.status === "LIVE").length;
  const pendingPlaces = allPlaces.filter((place: any) => place.status !== "LIVE").length;
  const adminUsers = users.filter((u: any) => u.role === "ADMIN").length;

  const stats = [
    { label: "Live Places", value: livePlaces, icon: MapPin, color: "text-emerald-600", bg: "bg-emerald-600/10" },
    { label: "Pending", value: pendingPlaces, icon: Clock, color: "text-amber-600", bg: "bg-amber-600/10" },
    { label: "Total Users", value: users.length, icon: Users, color: "text-blue-600", bg: "bg-blue-600/10" },
    { label: "Admins", value: adminUsers, icon: ShieldCheck, color: "text-purple-600", bg: "bg-purple-600/10" },
    { label: "Itineraries Today", value: itinerariesToday, icon: Map, color: "text-tripsync-forest", bg: "bg-tripsync-forest/10" },
    { label: "Submissions", value: submissionsThisWeek, icon: FileText, color: "text-indigo-600", bg: "bg-indigo-600/10" },
  ];

  const adminDataForChatbot = {
    stats: {
      livePlaces,
      pendingPlaces,
      totalUsers: users.length,
      adminUsers,
      itinerariesToday,
      submissionsThisWeek
    },
    latestUser: users[0]?.name || "None",
    recentActivity: recentActivity.slice(0, 5).map((a: any) => `${a.action}: ${a.detail}`),
    pendingReviewsCount: adminReview.length
  };

  return (
    <div className="shell space-y-8 py-10 relative">
      <AdminChatbot adminData={adminDataForChatbot} />
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-tripsync-forest/10 pb-6">
        <div>
          <h1 className="text-4xl font-bold text-tripsync-forest tracking-tight">Admin Dashboard</h1>
          <p className="text-base text-muted-foreground mt-2 max-w-2xl">
            Overview of platform activity, pending reviews, and user management.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="amber" className="px-3 py-1.5 text-sm shadow-sm">
            <Activity className="w-4 h-4 mr-2" />
            System Live
          </Badge>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-tripsync-forest/5 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
            <CardContent className="p-5 flex flex-col items-center justify-center text-center space-y-2">
              <div className={`p-3 rounded-full ${stat.bg} ${stat.color} mb-1 transition-transform hover:scale-110`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">{stat.label}</p>
              <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Links / Modules */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <Link href="/admin/pipeline" className="group relative overflow-hidden rounded-[24px] border border-tripsync-forest/10 bg-gradient-to-br from-white to-slate-50 p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
          <div className="absolute -top-6 -right-6 p-6 opacity-[0.03] transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12">
            <ClipboardCheck className="w-40 h-40" />
          </div>
          <div className="relative z-10 space-y-4">
            <div className="bg-tripsync-forest/10 w-14 h-14 rounded-2xl flex items-center justify-center text-tripsync-forest transition-transform group-hover:scale-110">
              <ClipboardCheck className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 group-hover:text-tripsync-moss transition-colors">Content Pipeline</h3>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">Review and manage submitted places and venues.</p>
            </div>
            <div className="flex items-center text-sm font-semibold text-tripsync-forest pt-2">
              View pipeline <ArrowRight className="w-4 h-4 ml-1.5 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        </Link>

        <Link href="/admin/itineraries" className="group relative overflow-hidden rounded-[24px] border border-emerald-900/10 bg-gradient-to-br from-white to-emerald-50/50 p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-emerald-900/20">
          <div className="absolute -top-6 -right-6 p-6 opacity-[0.03] transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12">
            <Map className="w-40 h-40" />
          </div>
          <div className="relative z-10 space-y-4">
            <div className="bg-emerald-600/10 w-14 h-14 rounded-2xl flex items-center justify-center text-emerald-600 transition-transform group-hover:scale-110">
              <Map className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 group-hover:text-emerald-700 transition-colors">Review Itineraries</h3>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">Moderate user-created itineraries and trips.</p>
            </div>
            <div className="flex items-center text-sm font-semibold text-emerald-600 pt-2">
              View reviews <ArrowRight className="w-4 h-4 ml-1.5 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        </Link>

        <Link href="/admin/users" className="group relative overflow-hidden rounded-[24px] border border-amber-900/10 bg-gradient-to-br from-amber-50/50 to-orange-50/30 p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-amber-900/20">
          <div className="absolute -top-6 -right-6 p-6 opacity-[0.03] transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12">
            <Users className="w-40 h-40" />
          </div>
          <div className="relative z-10 space-y-4">
            <div className="bg-amber-600/15 w-14 h-14 rounded-2xl flex items-center justify-center text-amber-700 transition-transform group-hover:scale-110">
              <Users className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 group-hover:text-amber-800 transition-colors">Manage Users</h3>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">Control access, ban users, and assign roles.</p>
            </div>
            <div className="flex items-center text-sm font-semibold text-amber-700 pt-2">
              Manage access <ArrowRight className="w-4 h-4 ml-1.5 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        </Link>

        <Link href="/admin/analytics" className="group relative overflow-hidden rounded-[24px] border border-indigo-900/10 bg-gradient-to-br from-white to-indigo-50/50 p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-indigo-900/20">
          <div className="absolute -top-6 -right-6 p-6 opacity-[0.03] transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-12">
            <BarChart3 className="w-40 h-40" />
          </div>
          <div className="relative z-10 space-y-4">
            <div className="bg-indigo-600/10 w-14 h-14 rounded-2xl flex items-center justify-center text-indigo-600 transition-transform group-hover:scale-110">
              <BarChart3 className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 group-hover:text-indigo-700 transition-colors">Analytics</h3>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">View detailed traffic and usage reports.</p>
            </div>
            <div className="flex items-center text-sm font-semibold text-indigo-600 pt-2">
              View reports <ArrowRight className="w-4 h-4 ml-1.5 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        </Link>
      </div>

      {/* Main Split Sections */}
      <div className="grid gap-8 xl:grid-cols-[1.3fr,0.7fr]">
        {/* Admin Review List */}
        <Card className="border-tripsync-forest/10 shadow-sm overflow-hidden rounded-[28px]">
          <div className="bg-slate-50/50 border-b border-tripsync-forest/5 px-8 py-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-tripsync-amber/20 rounded-xl text-amber-700 shadow-sm">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Ready to go live</h2>
                <p className="text-sm text-muted-foreground mt-0.5">Pending your final approval</p>
              </div>
            </div>
            <Badge variant="forest" className="rounded-full px-4 py-1.5 text-sm shadow-sm">{adminReview.length} items</Badge>
          </div>
          
          <CardContent className="p-8">
            <div className="space-y-6">
              {adminReview.length > 0 ? (
                adminReview.map((place: any) => (
                  <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:border-tripsync-forest/30 hover:shadow-md" key={place.id}>
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h3 className="text-2xl font-bold text-slate-800">{place.title}</h3>
                          <Badge variant="slate" className="shadow-sm">{place.category}</Badge>
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground gap-2">
                          <span className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-md"><MapPin className="w-3.5 h-3.5" /> {place.city}</span>
                          <span className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-md"><Users className="w-3.5 h-3.5" /> {place.submittedBy?.name || "Unknown"}</span>
                        </div>
                      </div>
                      <Link href={`/place/${place.id}`}>
                        <Button variant="outline" size="sm" className="w-full md:w-auto rounded-full font-semibold border-slate-200 shadow-sm">
                          Preview Details
                        </Button>
                      </Link>
                    </div>
                    
                    <div className="mt-5 text-sm leading-relaxed text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-100 shadow-inner">
                      {place.description}
                    </div>

                    <form action={submitAdminReviewAction} className="mt-6 border-t border-slate-100 pt-6">
                      <input name="placeId" type="hidden" value={place.id} />
                      <div className="space-y-4">
                        <textarea
                          className="min-h-[100px] w-full rounded-[20px] border border-slate-200 bg-white px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-tripsync-forest/50 transition-all resize-none shadow-sm placeholder:text-slate-400"
                          name="comment"
                          placeholder="Leave an optional note for the contributor regarding your decision..."
                        />
                        <div className="flex flex-wrap gap-3 pt-2">
                          <Button name="decision" type="submit" value="APPROVE" variant="primary" className="gap-2 shadow-sm">
                            <CheckCircle2 className="w-4 h-4" /> Approve & Publish
                          </Button>
                          <Button name="decision" type="submit" value="REJECT" variant="ghost" className="text-red-600 hover:text-red-700 hover:bg-red-50 font-semibold">
                            Reject Submission
                          </Button>
                        </div>
                      </div>
                    </form>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center bg-slate-50/50 rounded-[28px] border-2 border-dashed border-slate-200">
                  <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm mb-5">
                    <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800">All caught up!</h3>
                  <p className="text-sm text-muted-foreground max-w-sm mt-2 leading-relaxed">
                    There are no pending submissions awaiting your review right now. Great job keeping the queue clear.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="border-tripsync-forest/10 shadow-sm h-fit rounded-[28px] overflow-hidden">
          <div className="bg-slate-50/50 border-b border-tripsync-forest/5 px-8 py-6 flex items-center gap-4">
             <div className="p-2.5 bg-indigo-600/10 rounded-xl text-indigo-600 shadow-sm">
               <Clock className="w-6 h-6" />
             </div>
             <div>
               <h2 className="text-2xl font-bold text-slate-800">Recent Activity</h2>
               <p className="text-sm text-muted-foreground mt-0.5">Latest actions across the platform</p>
             </div>
          </div>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {recentActivity.length > 0 ? (
                recentActivity.map((item: any, idx: number) => (
                  <div className="p-6 flex items-start gap-5 transition-colors hover:bg-slate-50/50" key={item.id || idx}>
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-white text-slate-600 shrink-0 border border-slate-200 shadow-sm">
                       <Activity className="w-5 h-5" />
                    </div>
                    
                    <div className="flex-1 space-y-1.5 pt-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-600">{item.action}</span>
                        <span className="text-xs font-medium text-slate-400 whitespace-nowrap bg-slate-50 px-2 py-0.5 rounded-full">
                          {new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' })}
                        </span>
                      </div>
                      <p className="font-semibold text-[15px] text-slate-800 leading-snug">{item.detail}</p>
                      <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5 pt-1">
                        <Users className="w-3.5 h-3.5" /> {item.actor?.name || "System"}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center">
                   <p className="text-sm text-muted-foreground">No recent activity found.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
