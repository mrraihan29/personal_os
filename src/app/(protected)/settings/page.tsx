"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { useTheme } from "next-themes"
import { Moon, Sun, Monitor } from "lucide-react"
import * as React from "react"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const [isPending, startTransition] = React.useTransition()
  const [name, setName] = React.useState("mrraihan") // Ideally fetch from session props if available, otherwise static for now or fetch via useEffect
  
  // Note: In a real app we'd pass initial data as props or fetch in a server component wrapper
  
  const handleUpdateProfile = () => {
    startTransition(async () => {
      const { updateProfile } = await import("@/modules/auth/actions")
      const result = await updateProfile(name)
      if (result.success) {
        toast.success("Profile updated successfully")
      } else {
        toast.error(result.error)
      }
    })
  }

  const handleDeleteAccount = async () => {
    const { deleteAccount } = await import("@/modules/auth/actions")
    const result = await deleteAccount()
    if (result.success) {
      toast.success("Account deleted")
      // Redirect handled by layout/middleware mostly, but we can force it
      window.location.href = "/login"
    } else {
      toast.error(result.error)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      <div className="space-y-2">
         <h1 className="text-3xl font-heading font-black uppercase tracking-tight">Settings</h1>
         <p className="text-muted-foreground font-mono text-sm">Manage your profile, preferences, and account.</p>
      </div>

      <Separator className="bg-black/10" />

      {/* SECTION: PROFILE */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
            <div>
                <h3 className="text-lg font-bold font-heading">Profile</h3>
                <p className="text-sm text-muted-foreground">This is how others will see you.</p>
            </div>
        </div>
        
        <Card className="border-thick border-black shadow-hard overflow-hidden">
            <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* LEFT: AVATAR */}
                    <div className="flex-shrink-0 flex flex-col items-center gap-3">
                        <Avatar className="h-24 w-24 border-2 border-black shadow-sm">
                            <AvatarImage src="/avatars/01.png" />
                            <AvatarFallback className="bg-primary font-bold text-2xl border-2 border-black">MR</AvatarFallback>
                        </Avatar>
                        <Button variant="outline" size="sm" className="w-full text-xs h-8 border-black">
                            Upload New
                        </Button>
                    </div>

                    {/* RIGHT: FORM */}
                    <div className="flex-1 space-y-4 max-w-md">
                        <div className="space-y-1.5">
                            <Label htmlFor="name" className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Display Name</Label>
                            <Input 
                                id="name" 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="border-2 border-black focus-visible:ring-offset-0 focus-visible:ring-2 focus-visible:ring-black rounded-none transition-all font-medium" 
                            />
                            <p className="text-[10px] text-muted-foreground">
                                This is your public display name. It can be your real name or a pseudonym.
                            </p>
                        </div>

                        <div className="space-y-1.5">
                             <Label htmlFor="email" className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Email</Label>
                            <Input 
                                id="email" 
                                defaultValue="m.raihan.f@example.com" 
                                disabled 
                                className="border-2 border-black bg-muted text-muted-foreground rounded-none" 
                            />
                        </div>
                        
                        <div className="pt-2">
                            <Button 
                                onClick={handleUpdateProfile} 
                                disabled={isPending}
                                className="font-bold border-2 border-transparent hover:border-black/20"
                            >
                                {isPending ? "Saving..." : "Save Profile"}
                            </Button> 
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
      </section>

      {/* SECTION: APPEARANCE */}
      <section className="space-y-4">
         <div>
            <h3 className="text-lg font-bold font-heading">Appearance</h3>
            <p className="text-sm text-muted-foreground">Customize the interface theme.</p>
        </div>
        
        <Card className="border-2 border-black shadow-sm">
            <CardContent className="p-6 flex items-center justify-between">
                <div className="space-y-1">
                    <Label className="text-base">Interface Theme</Label>
                    <p className="text-xs text-muted-foreground max-w-[250px]">
                        Select your preferred theme for the dashboard.
                    </p>
                </div>
                
                <div className="flex items-center gap-1 bg-muted/50 p-1.5 rounded-lg border border-black/10">
                    <button 
                        onClick={() => setTheme("light")}
                        className={`p-2 rounded-md transition-all ${theme === 'light' ? 'bg-white shadow-sm border border-black/10 text-black' : 'text-muted-foreground hover:text-black'}`}
                    >
                        <Sun className="w-4 h-4" />
                    </button>
                    <button 
                         onClick={() => setTheme("dark")}
                         className={`p-2 rounded-md transition-all ${theme === 'dark' ? 'bg-black shadow-sm text-white' : 'text-muted-foreground hover:text-black'}`}
                    >
                        <Moon className="w-4 h-4" />
                    </button>
                    <button 
                         onClick={() => setTheme("system")}
                         className={`p-2 rounded-md transition-all ${theme === 'system' ? 'bg-white shadow-sm border border-black/10 text-black' : 'text-muted-foreground hover:text-black'}`}
                    >
                        <Monitor className="w-4 h-4" />
                    </button>
                </div>
            </CardContent>
        </Card>
      </section>

      {/* SECTION: DANGER */}
      <section className="space-y-4 pt-4">
         <div className="rounded-lg border-2 border-destructive/20 bg-destructive/5 p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1">
                    <h4 className="text-destructive font-bold flex items-center gap-2">
                        Delete Account
                    </h4>
                    <p className="text-sm text-muted-foreground max-w-sm">
                        Permanently delete your account and all associated data. This action cannot be undone.
                    </p>
                </div>
                 <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive" className="border-2 border-transparent hover:border-black/20 font-bold whitespace-nowrap">
                            Delete Account
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete your account and remove your data from our servers.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDeleteAccount} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                Delete
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
         </div>
      </section>
    </div>
  )
}
