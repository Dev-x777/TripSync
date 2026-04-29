"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { Card, CardContent } from "@/components/ui/card";

const COLORS = ["#1B4332", "#F59E0B", "#315843", "#8A5A13", "#DCC8A8"];

export function AnalyticsCharts({
  submissions,
  cities,
  categories,
}: {
  submissions: { label: string; submissions: number; approvals: number }[];
  cities: { city: string; count: number }[];
  categories: { name: string; value: number }[];
}) {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card>
        <CardContent className="space-y-4 pt-6">
          <h3 className="text-2xl">Submissions vs approvals</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={submissions}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EADBC8" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Line dataKey="submissions" stroke="#1B4332" strokeWidth={3} />
                <Line dataKey="approvals" stroke="#F59E0B" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <h3 className="text-2xl">Top cities</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cities}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EADBC8" />
                <XAxis dataKey="city" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#1B4332" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card className="xl:col-span-2">
        <CardContent className="space-y-4 pt-6">
          <h3 className="text-2xl">Category mix</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categories} dataKey="value" nameKey="name" outerRadius={120}>
                  {categories.map((entry, index) => (
                    <Cell fill={COLORS[index % COLORS.length]} key={entry.name} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
