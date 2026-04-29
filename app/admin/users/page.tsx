import { getReviewQueues } from "@/lib/site-data";
import { UserPlus, ShieldIcon, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const { users } = await getReviewQueues();
  const admins = users.filter((user: any) => user.role === "ADMIN");
  const regularUsers = users.filter((user: any) => user.role === "USER");

  return (
    <div className="shell space-y-8 py-12">
      <div>
        <h1 className="text-3xl font-semibold text-tripsync-forest">Manage Users & Access</h1>
        <p className="text-sm text-muted-foreground mt-1">Control platform access and manage administrator roles.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-[1fr,350px]">
        <div className="space-y-6">
          <Card>
            <CardHeader className="border-b border-tripsync-forest/10 pb-4">
              <CardTitle className="text-xl">Platform Directory</CardTitle>
              <CardDescription>All registered users across TripSync.</CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto pt-6">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-tripsync-forest/10 text-muted-foreground">
                    <th className="py-3 pr-4 font-semibold uppercase tracking-wider text-[11px]">Name</th>
                    <th className="py-3 pr-4 font-semibold uppercase tracking-wider text-[11px]">Email</th>
                    <th className="py-3 pr-4 font-semibold uppercase tracking-wider text-[11px]">Role</th>
                    <th className="py-3 pr-4 font-semibold uppercase tracking-wider text-[11px]">Score</th>
                    <th className="py-3 pr-4 font-semibold uppercase tracking-wider text-[11px]">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user: any) => (
                    <tr className="border-b border-tripsync-forest/5 hover:bg-tripsync-forest/5 transition-colors" key={user.id}>
                      <td className="py-4 pr-4 font-medium text-tripsync-forest">{user.name}</td>
                      <td className="py-4 pr-4 text-muted-foreground">{user.email}</td>
                      <td className="py-4 pr-4">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${user.role === 'ADMIN' ? 'bg-tripsync-amber/20 text-tripsync-forest' : 'bg-slate-100 text-slate-700'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="py-4 pr-4">{user.contributorScore}</td>
                      <td className="py-4 pr-4">
                        <span className={`inline-flex items-center gap-1.5 ${user.bannedAt ? 'text-red-600' : 'text-emerald-600'}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${user.bannedAt ? 'bg-red-600' : 'bg-emerald-600'}`}></span>
                          {user.bannedAt ? "Suspended" : "Active"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-tripsync-forest text-tripsync-ivory border-none">
            <CardContent className="pt-6">
              <ShieldIcon className="h-8 w-8 text-tripsync-amber mb-4" />
              <h3 className="text-xl font-medium mb-1">Add Administrator</h3>
              <p className="text-sm text-tripsync-ivory/80 mb-6">
                Grant admin permissions to an existing user via their email address.
              </p>
              
              <form className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wider text-tripsync-amber font-semibold">User Email Address</label>
                  <input 
                    type="email" 
                    placeholder="colleague@tripsync.com"
                    className="w-full rounded-[16px] bg-white/10 px-4 py-3 text-sm placeholder:text-tripsync-ivory/40 focus:outline-none focus:ring-2 focus:ring-tripsync-amber border border-white/20 transition-all"
                  />
                </div>
                <Button variant="accent" className="w-full hover:bg-tripsync-amber hover:text-tripsync-forest bg-tripsync-amber text-tripsync-forest font-semibold" type="button">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Grant Admin Role
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-white/50 backdrop-blur-sm">
              <CardContent className="p-5 text-center">
                <Users className="mx-auto h-5 w-5 text-muted-foreground mb-2" />
                <p className="text-xs uppercase tracking-[0.1em] text-muted-foreground">Total Users</p>
                <p className="text-2xl font-bold text-tripsync-forest">{regularUsers.length}</p>
              </CardContent>
            </Card>
            <Card className="bg-tripsync-amber/10 border-tripsync-amber/30 backdrop-blur-sm">
              <CardContent className="p-5 text-center">
                <ShieldIcon className="mx-auto h-5 w-5 text-tripsync-forest mb-2" />
                <p className="text-xs uppercase tracking-[0.1em] text-tripsync-forest/80">Admins</p>
                <p className="text-2xl font-bold text-tripsync-forest">{admins.length}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
