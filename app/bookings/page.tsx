import { SectionHeading } from "@/components/shared/section-heading";
import { BookingTabs } from "@/components/bookings/booking-tabs";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bookings | TripSync",
  description: "Search and book flights, trains, and hotels for your next trip.",
};

export default function BookingsPage() {
  return (
    <div className="relative min-h-screen">
      {/* Background with a subtle pattern/gradient to make the booking tab feel premium */}
      <div className="absolute inset-0 bg-gradient-to-br from-tripsync-ivory via-white to-tripsync-sage/20 -z-10" />
      
      <div className="shell space-y-12 py-16 sm:py-24">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <SectionHeading
            description="Search across hundreds of airlines, train operators, and hotels to find the perfect logistics for your itinerary."
            eyebrow="TripSync Bookings"
            title="Book your entire journey in one place"
          />
        </div>

        <BookingTabs />
        
        <div className="mt-24 grid md:grid-cols-3 gap-8">
            <div className="glass-card p-6 text-center space-y-3">
              <div className="h-12 w-12 rounded-full bg-tripsync-forest/10 flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-tripsync-forest"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </div>
              <h3 className="font-display text-xl">Secure Booking</h3>
              <p className="text-sm text-muted-foreground">All your payments and personal information are secured with bank-level encryption.</p>
            </div>
             <div className="glass-card p-6 text-center space-y-3">
              <div className="h-12 w-12 rounded-full bg-tripsync-forest/10 flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-tripsync-forest"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              </div>
              <h3 className="font-display text-xl">Real-time Updates</h3>
              <p className="text-sm text-muted-foreground">Get instant notifications about gate changes, delays, and booking confirmations.</p>
            </div>
             <div className="glass-card p-6 text-center space-y-3">
              <div className="h-12 w-12 rounded-full bg-tripsync-forest/10 flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-tripsync-forest"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              </div>
              <h3 className="font-display text-xl">Itinerary Sync</h3>
              <p className="text-sm text-muted-foreground">Bookings are automatically added to your active TripSync itinerary.</p>
            </div>
        </div>
      </div>
    </div>
  );
}
