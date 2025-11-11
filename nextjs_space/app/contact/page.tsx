
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Mail, ArrowLeft, MessageCircle } from 'lucide-react'

export const metadata = {
  title: 'Contact | Onchaineye',
  description: 'Get in touch with the Onchaineye team.',
}

export default function ContactPage() {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <div className="space-y-8">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="default" asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
          </Button>
        </div>

        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <MessageCircle className="h-16 w-16 text-primary" />
          </div>
          <h1 className="text-4xl font-bold">Contact Us</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Have questions or feedback? We'd love to hear from you.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card className="border-2 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Mail className="h-5 w-5" />
                <span>Email Support</span>
              </CardTitle>
              <CardDescription>
                Send us an email and we'll get back to you within 24 hours.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <a href="mailto:support@onchaineye.com">
                  support@onchaineye.com
                </a>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-2 shadow-lg">
            <CardHeader>
              <CardTitle>Business Inquiries</CardTitle>
              <CardDescription>
                For partnerships, integrations, or business opportunities.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <a href="mailto:business@onchaineye.com">
                  business@onchaineye.com
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold">How do I get started?</h3>
                <p className="text-sm text-muted-foreground">
                  Simply create a free account and start exploring our analytics tools.
                </p>
              </div>
              <div>
                <h3 className="font-semibold">Which blockchains do you support?</h3>
                <p className="text-sm text-muted-foreground">
                  Currently we support Ethereum, Base, Arbitrum, and BSC, with more chains coming soon.
                </p>
              </div>
              <div>
                <h3 className="font-semibold">Is my data secure?</h3>
                <p className="text-sm text-muted-foreground">
                  Yes, we use industry-standard encryption and security practices to protect your data.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
