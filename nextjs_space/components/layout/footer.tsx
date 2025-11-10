
import Link from 'next/link'
import { Eye } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto max-w-7xl px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2">
            <Eye className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Onchaineye
            </span>
          </div>
          
          <div className="flex items-center space-x-6 text-sm text-muted-foreground">
            <Link 
              href="/about" 
              className="hover:text-foreground transition-colors"
            >
              About
            </Link>
            <Link 
              href="/contact" 
              className="hover:text-foreground transition-colors"
            >
              Contact
            </Link>
            <span>
              © 2024 Onchaineye. All rights reserved.
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
