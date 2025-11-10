
import { RegisterForm } from '@/components/auth/register-form'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sign Up | Onchaineye',
  description: 'Create your Onchaineye account',
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted/20 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Onchaineye
          </h1>
          <p className="text-muted-foreground mt-2">
            Blockchain Analytics Platform
          </p>
        </div>
        <RegisterForm />
      </div>
    </div>
  )
}
