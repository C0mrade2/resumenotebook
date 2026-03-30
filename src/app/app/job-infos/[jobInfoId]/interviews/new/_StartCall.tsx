"use client"

import { JobInfoTable } from "@/drizzle/schema";
import { useVoice, VoiceReadyState } from "@humeai/voice-react";
import { Button } from "@/components/ui/button";
import { env } from "@/data/env/client";
import { Loader2Icon, PhoneOffIcon } from "lucide-react";
import { MicOffIcon } from "lucide-react";
import { MicIcon } from "lucide-react";
import { useMemo } from "react";
import { condenseChatMessages } from "@/services/hume/lib/condenseChatMessages";
import { CondensedMessages } from "@/services/hume/components/CondensedMessages";
import { createInterview } from "@/features/interviews/actions";
import { error } from "console";
import { errorToast } from "@/lib/errorToast";
import { useState, useEffect } from "react";
import { updateInterview } from "@/features/interviews/actions";
import { useRef } from "react";
import { useRouter } from "next/navigation";

export function StartCall({jobInfo, user, accessToken}: {accessToken: string, jobInfo: Pick<typeof JobInfoTable.$inferSelect, "id"  | "title" | "description" | "experienceLevel">, user: {name: string, imageUrl: string | null}}) { 

    //Right here --> I've set up the useVoice hook of VoiceProvider. Those are being provided by my VoiceProvider
    //One of them controls the state of the VoiceProvider (whether Voice Provider had received all this data and wants to change the state)


    //We will basically receive chatMetadata as the functionality from the Hume AI API due to availability of useVoice hook
    const {connect, chatMetadata, readyState, callDurationTimestamp} = useVoice()
    const [interviewId, setInterviewId] = useState<string | null>(null)
    const router = useRouter()
    //Then --> I want to set up the basic fundamental in order to set up syncing for my callDurationTimeStamp
    //First of all --> I need to put the event listeners to current callDurationTimestamp we've got
    //from our hume AI API through websocket
    //durationRef is basically an access point in order to get the access to our current time
    //In order for us to later set this time for our current callDurationTimestamp we will use later in both --> updating DB for that
    //specific interview row and also for UI experience
const durationRef = useRef(callDurationTimestamp);

// Update the ref whenever callDurationTimestamp changes
useEffect(() => {
    durationRef.current = callDurationTimestamp;
}, [callDurationTimestamp]);

    //Syncing for the chatId of hume AI API
    useEffect(() => {
        if(chatMetadata?.chatId == null || interviewId == null) {
            return; //We will return nothing if we have no interview or no chat id from chatmetadata (meaning no connection through web socket)
        }
        //This one is needed to sync the chatId
        updateInterview(interviewId, {humeChatId: chatMetadata.chatId});
    }, [chatMetadata?.chatId, interviewId])


    //I also want to synce my interview for --> chatDurationTimeStamp
    useEffect(() => {
        if(interviewId == null) return;
        const intervalId = setInterval(() => {
            if(durationRef.current == null) return;
            updateInterview(interviewId, {duration: durationRef.current})
        }, 10000)
        return () => clearInterval(intervalId)
    }, [interviewId])

    //Handle disconnect
    useEffect(() => {
        if (readyState !== VoiceReadyState.CLOSED) return;
        
        if (interviewId == null) {
        // Wrap in braces so the Promise isn't returned to useEffect
        router.push(`/app/job-infos/${jobInfo.id}/interviews`);
        return; 
    }
    if(durationRef.current != null) {
        updateInterview(interviewId, { duration: durationRef.current });
    }

    router.push(`/app/job-infos/${jobInfo.id}/interviews/${interviewId}`);
}, [interviewId, readyState, jobInfo.id, router]); // Added missing dependencies
    //I've got the interviewId 
        
    if(readyState === VoiceReadyState.IDLE) {
        return <div className="flex justify-center items-center h-screen-header">
            <Button size="lg" onClick={async() =>  { 
                //Every time we press on this button --> we will essentially create a brand new interview by passing down
                //the jobInfo.id from the jobInfo as the prop of jobInfoId (under the name of)
            const res = await createInterview({jobInfoId: jobInfo.id})
            //Next --> after inserting/creating new interview
            if(res.error) {
                throw errorToast(res.message) 
            }
            //I want to grab that specific id of interview out of the res and set it up to my interviewId state constant
            setInterviewId(res.id)
            
            //Right after this --> the connection will run --> we will create the web socket connection between our Hume AI API and us (app)
            connect({ auth: {type: "accessToken", value: accessToken},
            configId: env.NEXT_PUBLIC_HUME_CONFIG_ID,
            sessionSettings: {
                type: "session_settings",
                variables: {
                    userName: user.name,
                    title: jobInfo.title || "Not Specified",
                    description: jobInfo.description,
                    experienceLevel: jobInfo.experienceLevel,
                }
            }
            })}}>Start Interview</Button>
        </div>
    }
    //This one is for --> 
    if(readyState === VoiceReadyState.CONNECTING || readyState === VoiceReadyState.CLOSED) {
        <div className="h-screen-header flex items-center justify-center">
            <Loader2Icon className="animate-spin size-24"/>
        </div>
    }

    return <div className="overflow-y-auto h-screen-header flex flex-col-reverse">
        <div className="container py-6 flex flex-col items-center justify-end gap-4">
            <Messages user={user}/>
            <Controls />
        </div>
    </div>
}


//This function right here --> for receiving the user and it's gonna stand for Messages.

//The actual Messages component purpose is to render out the messages that the VoiceProvider provides to us through websocket
//connection and contextualization/broadcasting
function Messages({user} : {user : {name: string; imageUrl: string | null}}){
    
    //First of all --> I have to get the information about the messages that I will receive from the hume AI servers (their cloud api prob) through websockets
    //By using the useVoice react state hook
    const {messages, fft} = useVoice()


    //I will use the useMemo (react hook that helps me make the messages from raw array to condensed ones)
    const condensedMessages = useMemo(() => {
        return condenseChatMessages(messages);
    }, [messages])

    return <CondensedMessages className="max-w-5xl" messages={condensedMessages} user = {{...user, imageUrl: user.imageUrl ?? ""}} maxFft = {Math.max(...fft)}></CondensedMessages>
}


//I also want to create a client component of controls
function Controls() {
    //I have to grab the disconnect functionality out of my VoiceProvider.


    //useVoice react hook is going to help me receive the data for isMuted, mute, unmute, micFft, callDurationTimestamp, disconnect
    const {disconnect, isMuted, mute, unmute, micFft, callDurationTimestamp} = useVoice();
    //isMuted --> if my mic is muted (check)
    //mute --> mute the mic
    //unmute --> unmute the mic
    //micFft --> frequency of how you're talking
    //callDurationTimestap --> for how long you're in this call rn

    //That specific functionality is going to take a look whether we have our mic muted


    //My isMuted is false by default
    return (
        //I will pass down the big div (it's gonna be a container for my --> mic, mic-Fft (fast fourier transformation)
        //and callDurationTimestamp, and also disconnect)
    <div className="flex gap-5 rounded border px-5 py-2 w-fit sticky bottom-6 bg-background items-center">
        
        <Button variant = "ghost" size ="icon" className="-mx-3" onClick={() => (isMuted? unmute() : mute())}>
            {isMuted? <MicOffIcon className="text-destructive"/> : <MicIcon />}
            <span className="sr-only">{isMuted ? "Unmute" : "Mute"}</span>
        </Button>
        
        
        <div className="self-stretch">
        <FftVisualizer fft={micFft}/>
        </div>
        
        <div className="text-sm text-muted-foreground tabular-nums">
            {callDurationTimestamp}
        </div>

        <Button variant="ghost" size="icon" className="-mx-3" onClick={disconnect}>
            <PhoneOffIcon className="text-destructive"/>
            <span className="sr-only">End Call</span>
        </Button>
    </div>
    )
}

//Functionalities:
//


//This functionality was made for the frequency of how you talk
function FftVisualizer({fft} : {fft: number[]}) {
    return (
        <div className="flex gap-1 items-center h-full"> 
            {fft.map((value, index) => {
                //We are first of all --> going through ght fast fourier transform values
                //Then we want to generate the percent for every single value that we can possible get from FFT
                //Then we find a percent and pass every percent down with the key index that works for every single value aligning
                const percent = (value/4) * 100
                //In the case if our percent is less than 10 and it's true --> return 0, otherwise if it's now not true --> return percent
                return <div key = {index} className="min-h-0.5 bg-primary/75 w-0.5 rounded " style={{height: `${percent < 10 ? 0 : percent}%`}}/>

            })}
        </div>
    )
}