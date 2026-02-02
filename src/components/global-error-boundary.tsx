"use client"

import * as React from "react"
import { AlertCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface ErrorBoundaryProps {
  children: React.ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo)
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null })
    // Optional: reload page if needed
    // window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 h-full flex items-center justify-center">
             <Alert variant="destructive" className="max-w-md border-2 border-black shadow-hard bg-white">
                <AlertCircle className="h-5 w-5" />
                <AlertTitle className="font-bold text-lg">Something went wrong</AlertTitle>
                <AlertDescription className="mt-2 space-y-4">
                    <p className="text-sm">{this.state.error?.message || "An unexpected error occurred."}</p>
                    <Button onClick={this.handleRetry} className="w-full border-2 border-black" variant="outline">
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Try Again
                    </Button>
                </AlertDescription>
             </Alert>
        </div>
      )
    }

    return this.props.children
  }
}
