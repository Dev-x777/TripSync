import { updateSettingsAction } from "@/app/actions";
import { getAdminSettingsData } from "@/lib/site-data";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const { settings, cities } = await getAdminSettingsData();

  return (
    <div className="shell space-y-8 py-12">

      <Card>
        <CardContent className="space-y-5 pt-6">
          <h1 className="text-4xl">Site settings</h1>
          <form action={updateSettingsAction} className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Guest AI rate limit / hour</label>
              <input
                className="h-11 w-full rounded-2xl border border-tripsync-forest/10 bg-white px-4 text-sm"
                defaultValue={settings.guestRateLimit}
                name="guestRateLimit"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">User AI rate limit / hour</label>
              <input
                className="h-11 w-full rounded-2xl border border-tripsync-forest/10 bg-white px-4 text-sm"
                defaultValue={settings.userRateLimit}
                name="userRateLimit"
              />
            </div>
            <label className="flex items-center gap-3 text-sm lg:col-span-2">
              <input defaultChecked={Boolean(settings.announcementEnabled)} name="announcementEnabled" type="checkbox" />
              Enable site announcement
            </label>
            <div className="space-y-2 lg:col-span-2">
              <label className="text-sm font-medium">Announcement message</label>
              <textarea
                className="min-h-[140px] w-full rounded-[24px] border border-tripsync-forest/10 bg-white px-4 py-3 text-sm"
                defaultValue={settings.announcementMessage}
                name="announcementMessage"
              />
            </div>

            <div className="space-y-3 lg:col-span-2">
              <label className="text-sm font-medium">Featured cities on the homepage</label>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {cities.map((city: any) => (
                  <label className="flex items-center gap-3 rounded-[20px] border border-tripsync-forest/10 bg-white px-4 py-3 text-sm" key={city.slug}>
                    <input
                      defaultChecked={settings.featuredCities.includes(city.slug)}
                      name="featuredCities"
                      type="checkbox"
                      value={city.slug}
                    />
                    <span>
                      {city.name}
                      <span className="ml-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">{city.country}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2 lg:col-span-2">
              <label className="text-sm font-medium">Welcome email template</label>
              <textarea
                className="min-h-[120px] w-full rounded-[24px] border border-tripsync-forest/10 bg-white px-4 py-3 text-sm"
                defaultValue={settings.emailTemplates.welcome}
                name="welcomeTemplate"
              />
            </div>

            <div className="space-y-2 lg:col-span-2">
              <label className="text-sm font-medium">Submission received template</label>
              <textarea
                className="min-h-[120px] w-full rounded-[24px] border border-tripsync-forest/10 bg-white px-4 py-3 text-sm"
                defaultValue={settings.emailTemplates.submissionReceived}
                name="submissionReceivedTemplate"
              />
            </div>

            <div className="space-y-2 lg:col-span-2">
              <label className="text-sm font-medium">Status update template</label>
              <textarea
                className="min-h-[120px] w-full rounded-[24px] border border-tripsync-forest/10 bg-white px-4 py-3 text-sm"
                defaultValue={settings.emailTemplates.statusUpdate}
                name="statusUpdateTemplate"
              />
            </div>
            <div className="lg:col-span-2">
              <Button type="submit" variant="accent">
                Save settings
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
