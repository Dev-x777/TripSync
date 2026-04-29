"use client";

import { useState } from "react";
import { Plane, Train, Hotel, Search, ArrowRightLeft, Loader2, Star, Clock, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { searchFlights, searchHotels, searchTrains } from "@/app/bookings/actions";

type Tab = "flights" | "trains" | "hotels";

// Common locations for auto-suggest
const COMMON_LOCATIONS = [
  "New York (NYC)", "London (LHR)", "Paris (CDG)", "Tokyo (HND)", 
  "Dubai (DXB)", "Singapore (SIN)", "Rome (FCO)", "Barcelona (BCN)", 
  "Mumbai (BOM)", "Delhi (DEL)", "Sydney (SYD)", "Los Angeles (LAX)",
  "Chicago (ORD)", "San Francisco (SFO)", "Amsterdam (AMS)", "Madrid (MAD)",
  "Bangkok (BKK)", "Istanbul (IST)", "Toronto (YYZ)"
];

export function BookingTabs() {
  const [activeTab, setActiveTab] = useState<Tab>("flights");

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      
      {/* Shared Datalist for Auto-suggestions */}
      <datalist id="locations-list">
        {COMMON_LOCATIONS.map(loc => <option key={loc} value={loc} />)}
      </datalist>

      <div className="flex justify-center gap-4">
        <button
          onClick={() => setActiveTab("flights")}
          className={cn(
            "flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition-all",
            activeTab === "flights"
              ? "bg-tripsync-forest text-white shadow-md"
              : "bg-white/50 text-tripsync-forest hover:bg-white"
          )}
        >
          <Plane className="h-4 w-4" />
          Flights
        </button>
        <button
          onClick={() => setActiveTab("trains")}
          className={cn(
            "flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition-all",
            activeTab === "trains"
              ? "bg-tripsync-forest text-white shadow-md"
              : "bg-white/50 text-tripsync-forest hover:bg-white"
          )}
        >
          <Train className="h-4 w-4" />
          Trains
        </button>
        <button
          onClick={() => setActiveTab("hotels")}
          className={cn(
            "flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition-all",
            activeTab === "hotels"
              ? "bg-tripsync-forest text-white shadow-md"
              : "bg-white/50 text-tripsync-forest hover:bg-white"
          )}
        >
          <Hotel className="h-4 w-4" />
          Hotels
        </button>
      </div>

      <Card className="border-none shadow-xl bg-white/80 backdrop-blur-md">
        <CardContent className="p-6 sm:p-8">
          {activeTab === "flights" && <FlightSearchForm />}
          {activeTab === "trains" && <TrainSearchForm />}
          {activeTab === "hotels" && <HotelSearchForm />}
        </CardContent>
      </Card>
    </div>
  );
}

function FlightSearchForm() {
  const [results, setResults] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const data = await searchFlights(formData);
    setResults(data);
    setLoading(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="w-full space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">From</label>
            <Input list="locations-list" name="from" placeholder="City or Airport" className="h-12 bg-white" required />
          </div>
          <div className="hidden sm:flex mt-6 shrink-0 h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-muted-foreground">
            <ArrowRightLeft className="h-4 w-4" />
          </div>
          <div className="w-full space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">To</label>
            <Input list="locations-list" name="to" placeholder="City or Airport" className="h-12 bg-white" required />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">Departure</label>
            <Input name="date" type="date" className="h-12 bg-white" required />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">Return</label>
            <Input type="date" className="h-12 bg-white" />
          </div>
        </div>
        <div className="pt-4 flex justify-end">
          <Button type="submit" size="lg" disabled={loading} className="w-full sm:w-auto h-12 px-8 text-base shadow-lg hover:shadow-xl transition-all">
            {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Search className="h-4 w-4 mr-2" />}
            {loading ? "Searching Live Data..." : "Search Flights"}
          </Button>
        </div>
      </form>

      {results && (
        <div className="space-y-4 pt-6 border-t animate-in slide-in-from-bottom-4">
          <h3 className="font-display text-xl mb-4">Available Flights</h3>
          {results.length === 0 ? (
             <div className="text-center py-8 text-muted-foreground">No flights found for this route. Try another date.</div>
          ) : results.map((flight) => (
            <div key={flight.id} className="flex flex-col sm:flex-row justify-between items-center p-4 rounded-xl border bg-white shadow-sm hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row items-center gap-6 w-full sm:w-auto">
                <div className="font-semibold text-lg min-w-[120px] text-center sm:text-left">{flight.airline}</div>
                <div className="flex items-center gap-4 text-center">
                  <div>
                    <div className="font-bold text-xl">{flight.departure}</div>
                    <div className="text-sm text-muted-foreground">{flight.from}</div>
                  </div>
                  <div className="flex flex-col items-center px-4">
                    <div className="text-xs text-muted-foreground mb-1">{flight.duration}</div>
                    <div className="w-24 h-[1px] bg-border relative">
                      <Plane className="h-3 w-3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-tripsync-forest bg-white px-1" />
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">{flight.stops}</div>
                  </div>
                  <div>
                    <div className="font-bold text-xl">{flight.arrival}</div>
                    <div className="text-sm text-muted-foreground">{flight.to}</div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-center sm:items-end mt-4 sm:mt-0 gap-2">
                <div className="font-display text-2xl text-tripsync-forest">{flight.price}</div>
                <a href={flight.link} target="_blank" rel="noopener noreferrer">
                    <Button variant="accent">Select</Button>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TrainSearchForm() {
  const [results, setResults] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const data = await searchTrains(formData);
    setResults(data);
    setLoading(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="w-full space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">From Station</label>
            <Input list="locations-list" name="from" placeholder="City or Station" className="h-12 bg-white" required />
          </div>
          <div className="hidden sm:flex mt-6 shrink-0 h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-muted-foreground">
            <ArrowRightLeft className="h-4 w-4" />
          </div>
          <div className="w-full space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">To Station</label>
            <Input list="locations-list" name="to" placeholder="City or Station" className="h-12 bg-white" required />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">Date</label>
            <Input name="date" type="date" className="h-12 bg-white" required />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">Passengers</label>
            <Input type="number" placeholder="1" min={1} className="h-12 bg-white" />
          </div>
        </div>
        <div className="pt-4 flex justify-end">
          <Button type="submit" size="lg" disabled={loading} className="w-full sm:w-auto h-12 px-8 text-base shadow-lg hover:shadow-xl transition-all bg-emerald-600 hover:bg-emerald-700">
            {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Search className="h-4 w-4 mr-2" />}
            {loading ? "Searching Live Data..." : "Search Trains"}
          </Button>
        </div>
      </form>

      {results && (
        <div className="space-y-4 pt-6 border-t animate-in slide-in-from-bottom-4">
          <h3 className="font-display text-xl mb-4">Available Trains</h3>
          {results.length === 0 ? (
             <div className="text-center py-8 text-muted-foreground">No trains found for this route. Try another date.</div>
          ) : results.map((train) => (
            <div key={train.id} className="flex flex-col sm:flex-row justify-between items-center p-4 rounded-xl border bg-white shadow-sm hover:shadow-md transition-shadow">
               <div className="flex flex-col sm:flex-row items-center gap-6 w-full sm:w-auto">
                <div className="font-semibold text-lg min-w-[120px] text-center sm:text-left">{train.operator}</div>
                <div className="flex items-center gap-4 text-center">
                  <div>
                    <div className="font-bold text-xl">{train.departure}</div>
                    <div className="text-sm text-muted-foreground">{train.from}</div>
                  </div>
                  <div className="flex flex-col items-center px-4">
                    <div className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3"/> {train.duration}</div>
                    <div className="w-24 h-[2px] bg-emerald-200 mt-1 mb-1"></div>
                  </div>
                  <div>
                    <div className="font-bold text-xl">{train.arrival}</div>
                    <div className="text-sm text-muted-foreground">{train.to}</div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-center sm:items-end mt-4 sm:mt-0 gap-2">
                <div className="font-display text-2xl text-emerald-600">{train.price}</div>
                 <a href={train.link} target="_blank" rel="noopener noreferrer">
                    <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">Book</Button>
                 </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function HotelSearchForm() {
  const [results, setResults] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const data = await searchHotels(formData);
    setResults(data);
    setLoading(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">Destination</label>
          <Input list="locations-list" name="destination" placeholder="Where are you going?" className="h-12 bg-white" required />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">Check-in</label>
            <Input name="checkin" type="date" className="h-12 bg-white" required />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">Check-out</label>
            <Input name="checkout" type="date" className="h-12 bg-white" required />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
           <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">Guests</label>
            <Input type="number" placeholder="2" min={1} className="h-12 bg-white" />
          </div>
           <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground ml-1">Rooms</label>
            <Input type="number" placeholder="1" min={1} className="h-12 bg-white" />
          </div>
        </div>
        <div className="pt-4 flex justify-end">
          <Button type="submit" size="lg" disabled={loading} className="w-full sm:w-auto h-12 px-8 text-base shadow-lg hover:shadow-xl transition-all bg-sky-600 hover:bg-sky-700">
            {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Search className="h-4 w-4 mr-2" />}
            {loading ? "Searching Live Data..." : "Search Hotels"}
          </Button>
        </div>
      </form>

      {results && (
        <div className="space-y-4 pt-6 border-t animate-in slide-in-from-bottom-4">
          <h3 className="font-display text-xl mb-4">Recommended Stays</h3>
          {results.length === 0 ? (
             <div className="text-center py-8 text-muted-foreground">No hotels found. Try another destination.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {results.map((hotel) => (
                <div key={hotel.id} className="rounded-xl border bg-white shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  <img src={hotel.image} alt={hotel.name} className="w-full h-48 object-cover" />
                  <div className="p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold text-lg leading-tight">{hotel.name}</h4>
                      <div className="flex items-center gap-1 bg-amber-100 text-amber-900 px-2 py-1 rounded text-xs font-bold">
                        <Star className="h-3 w-3 fill-current" />
                        {hotel.rating}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" />
                      {hotel.location}
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <div className="font-display text-xl text-sky-600">{hotel.price}</div>
                       <a href={hotel.link} target="_blank" rel="noopener noreferrer">
                          <Button size="sm" className="bg-sky-600 hover:bg-sky-700 text-white">Reserve</Button>
                       </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
