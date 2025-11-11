
import { NextRequest, NextResponse } from 'next/server'
import { downloadFile } from '@/lib/s3'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const key = searchParams.get('key')
    
    if (!key) {
      return NextResponse.json(
        { error: 'Missing image key' },
        { status: 400 }
      )
    }
    
    // Generate signed URL (valid for 1 hour)
    const signedUrl = await downloadFile(key, 3600)
    
    return NextResponse.json({ url: signedUrl })
  } catch (error: any) {
    console.error('Error generating signed URL:', error)
    return NextResponse.json(
      { error: 'Failed to generate image URL' },
      { status: 500 }
    )
  }
}
