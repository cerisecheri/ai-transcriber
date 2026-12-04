'use client'

import {useState, useEffect, useRef} from 'react'

import { supabase as client } from '@/lib/supabase'
import { Michroma } from 'next/font/google'

export default function Home(){
  const [recipes, setRecipes] = useState<any[]>([])
  const [isRecording, setIsRecording] = useState<boolean>(false)
  
  const audioChunksRef = useRef<Blob[]>([])
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)


  const addRecipe = async () => {
  const { data, error } = await client.from('recipes').select('*')
  if (error) {
    console.error("Database error:", error.message)
  }else if(data) {
    setRecipes(data)
  }
  }
  useEffect(() => {
    addRecipe()
  }, [])

  const clearRecipes = async() => {
    //const {error} = await client.from('recipes').delete().not('id', 'is', null)
    const { error } = await client.from('recipes').delete().neq('id', 0)
    if (error) {
      console.error("failed to clear the recipes:", error.message)
    }else{
      console.log("database is clean!")
      setRecipes([])
    }
  }


//ok so we made the function but we test it here
const testClick = async (audioFile : Blob) => {
  console.log("you clicked the button! yay!")
  console.log("Size of audio:", audioFile.size, "bytes")

  //empty cardboard box to hold audiofile
  const formData = new FormData()
  formData.append('file', audioFile)

  //POST-ing the file "formData" to /api/transcribe
  const response = await fetch('/api/transcribe', {
    method: 'POST',
    body: formData
  })

  //response that we just fetched is gibberish
  //turn it into json file in format {"title": wtvr, "instructions":wtvr}
  const translatedResponse = await response.json()

  //push it to Supabase
  const {error} = await client
  .from('recipes')
  .insert([
    {
      title: translatedResponse.title,
      instructions: translatedResponse.instructions,
      color: '#DB88DC'
    }
  ])
  .select()
  //error case
  if(error){
    console.error("ERROR:", error.message)
  }else{
    console.log("Recipie was saved to cloud! YAY!")
    //addRecipe()
    const newRecipeObj = {
      title: translatedResponse.title,
      instructions: translatedResponse.instructions,
      color: '#DB88DC'
    }
    setRecipes(prevRecipes => [...prevRecipes, newRecipeObj])
  }
}
  
  
//start recording function 
const startRecording = async () => {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const mediaRecorder = new MediaRecorder(stream)
  mediaRecorderRef.current = mediaRecorder
  audioChunksRef.current = []
  
  mediaRecorder.ondataavailable = (event) => {
   audioChunksRef.current.push(event.data)
  }
  mediaRecorder.onstop = () =>{
    const audioFile = new Blob(audioChunksRef.current, { type: 'audio/webm' })
    testClick(audioFile)
  }
  mediaRecorder.start()
}

//stop recording function 
const stopRecording = () => {
  mediaRecorderRef.current?.stop()
}


const recording = async () => {
  if(!isRecording) {
    await startRecording()
    setIsRecording(true)
    console.log("mic is on")
  }else{
    stopRecording()
    setIsRecording(false)
    console.log("mic off")
  }
}

  return (
<div className="min-h-screen bg-[#FFD97A] flex flex-col items-center p-6 space-y-8 relative"> 
<div className="flex justify-center w-full pt-6">
  <button 
  onClick={recording}
  className={`w-[168px] h-[168px] border-3 border-[#FF7002] flex items-center 
  justify-center rounded-full shadow-lg active:scale-80 transition-all text-5xl cursor-pointer
  ${isRecording ? `bg-[#FF639B] animate-pulse` : `bg-[#F99A5E]`}`}>
  {isRecording ? 'Stop' : 'Record'}
  </button>
</div>

<button 
  onClick={clearRecipes} 
  className="top-6 left-6 absolute shadow-md flex items-center justify-center 
  bg-[#5ED9F8] border-3 border-[#0B689D] text-[#0B689D] px-2 py-3 rounded-full 
  cursor-pointer active:scale-95 transition-all p-1 leading-tight"
>
  clear all
</button>

<div className="w-full max-w-md flex flex-col space-y-[15px]">
        {recipes?.map((recipe) => (
          <div key={recipe.id} 
          style={{backgroundColor: recipe.color}}
          className="p-6 rounded-2xl shadow-sm text-slate-800 cursor-pointer active:scale-95 transition-all">
            <h2 className="text-xl font-bold mb-2">
            {recipe.title}
            </h2>
            <p className="text-sm opacity-90">
            {recipe.instructions}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}









