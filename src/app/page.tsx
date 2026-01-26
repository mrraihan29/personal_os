"use client"

import { AppShell } from "@/components/layout/shell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ArrowRight, LayoutDashboard } from "lucide-react"
import Link from "next/link"

export default function Home() {
  return (
    <AppShell>
      <div className="space-y-8 max-w-5xl">
        {/* HERO */}
        <div className="space-y-4">
          <h1 className="text-4xl font-heading font-bold tracking-tighter sm:text-5xl md:text-6xl text-foreground">
            Welcome to <span className="text-primary bg-black px-2">Personal OS</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-[700px] border-l-4 border-secondary pl-4 py-2 bg-muted/30">
            The all-in-one operating system for your life, work, and finances.
            Built with strict Neo-Brutalist principles.
          </p>
          <div className="flex gap-4 pt-4">
            <Link href="/dashboard">
              <Button size="lg" className="group">
                <LayoutDashboard className="mr-2 h-5 w-5 group-hover:animate-pulse" />
                Go to Dashboard
              </Button>
            </Link>
            <Button variant="outline" size="lg">
              Documentation
            </Button>
          </div>
        </div>

        {/* STATUS CARDS */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="hover:translate-x-[-4px] hover:translate-y-[-4px] transition-transform">
            <CardHeader>
              <CardTitle>Phase 3: Design</CardTitle>
              <CardDescription>System Status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-mono text-primary">IN PROGRESS</div>
              <p className="text-sm mt-2">Implementing Core Atoms & Structure.</p>
            </CardContent>
          </Card>

           <Card className="hover:translate-x-[-4px] hover:translate-y-[-4px] transition-transform">
            <CardHeader>
              <CardTitle>Modules</CardTitle>
              <CardDescription>Feature Availability</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 font-mono text-sm">
                <div className="flex justify-between border-b pb-1">
                  <span>Finance</span>
                  <span className="text-muted-foreground">Pending</span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span>Projects</span>
                  <span className="text-muted-foreground">Pending</span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span>Knowledge</span>
                  <span className="text-muted-foreground">Pending</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
