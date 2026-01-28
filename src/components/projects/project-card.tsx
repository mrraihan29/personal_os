"use client"

import Link from "next/link"
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, Folder } from "lucide-react"

interface ProjectCardProps {
  project: {
    id: string
    name: string
    description?: string | null
    color: string
    updatedAt: Date
  }
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Card className="group hover:shadow-hard hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all duration-200 border-thick border-black">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-none border-2 border-black flex items-center justify-center text-white font-bold"
            style={{ backgroundColor: project.color }}
          >
            <Folder className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-lg leading-tight group-hover:underline">
              {project.name}
            </h3>
            <p className="text-xs text-muted-foreground font-mono">
              Last updated: {new Date(project.updatedAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground line-clamp-2 min-h-[40px]">
          {project.description || "No description provided."}
        </p>
      </CardContent>
      <CardFooter>
        <Link href={`/projects/${project.id}`} className="w-full">
          <Button className="w-full group-hover:bg-primary group-hover:text-black">
            Open Project <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  )
}
