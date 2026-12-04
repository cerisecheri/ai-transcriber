import { NextResponse } from 'next/server'
import OpenAI from 'openai'

export async function POST(request: Request) {
  try {
    console.log("SERVER LAYER: Incoming request intercepted successfully!")
    
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })
    
    // 1. Unpack the cardboard box here...
    const formData = await request.formData()
    const audioFile = formData.get('file') as File //used the 'file' label we used to pull it  out of the box
    console.log("Server intercepted file named:", audioFile.name)

    if(!audioFile){
      return NextResponse.json({ error: "Missing audio file"}, { status: 400 })
    }

    const transcription = await openai.audio.transcriptions.create({
      file: audioFile, 
      model: "whisper-1", 
    })

    console.log("RESULT:", transcription.text)
    // 2. Send it to OpenAI Whisper here...

    // 3. Send back a temporary dummy answer to satisfy the frontend
    return NextResponse.json({ 
      title: "Recipe", 
      instructions: transcription.text 
    })

  } catch (error: any) {
    console.error("Server Crash Error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}