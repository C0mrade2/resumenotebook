//This component was made in order to make sure that we can establish web socket connection through VoiceProvider
//and also for querying for user in db, for jobInfo in db and for fetching accessToken by using keys

import { getCurrentUser } from "@/services/clerk/lib/getCurrentUser";
import { Loader2Icon } from "lucide-react";
import { Suspense } from "react";
import { cacheTag } from "next/dist/server/use-cache/cache-tag";
import { getJobInfoIdTag } from "@/features/jobInfos/dbCache";
import { notFound } from "next/navigation";
import { db } from "@/drizzle/db";
import { eq, and } from "drizzle-orm";
import { JobInfoTable } from "@/drizzle/schema";
import {fetchAccessToken} from "hume" //Right here --> I am importing hume
import { env } from "@/data/env/server";
import { VoiceProvider } from "@humeai/voice-react"; //Right here --> we are importing VoiceProvider to establish websocket connection 
import { StartCall } from "./_StartCall";



export default async function NewInterviewPage({params} : {params : Promise<{jobInfoId: string}>}) {
    //Right here --> I am getting the jobInfoId out of the params by the time when I've just routed to my page.tsx of /new route
    const {jobInfoId} = await params;


    //Right here --> I am going to render the Suspense (meaning it will help us provide a fallback)
    return (
        <Suspense fallback={<div className="h-screen-header flex items-center justify-center">
            <Loader2Icon className="animate-spin size-24"/>
        </div>}>
        <SuspendedComponent jobInfoId = {jobInfoId}/>
        </Suspense>
    )
}


//Right here --> I've created a SuspendedComponent that is going to receive the jobInfoId.
//And it will receive the jobInfoId to later  query DB to later execute real function/component.
async function SuspendedComponent({jobInfoId} : {jobInfoId: string}) {
    //But first of all --> I have to await to grab the jobInfoId;

    

    //Right here --> in that component of SuspendedComponent --> we have to grab the information about jobInfo
    //The reason why I also need to get the user is to make sure that I can have a chat 
    //and inside of the chat --> I will simply have the logo of my user


    //Right here --> I will be getting the userId and I will also query DB for user (because I need user's logo for chatting)
    const {userId, redirectToSignIn, user} = await getCurrentUser({allData: true}) //I've put {allData: true} as an indicator that I need user
    //But I need userId to query the database along with my jobInfoId for data about job

    //Here I will be checking whether the userId and user is here
    if(userId == null || user == null) return redirectToSignIn(); //I will have to query for user

    //Right here --> I am going to query for the jobInfo right away after querying database for data 
    const jobInfo = await getJobInfo(jobInfoId, userId); //Right here --> I've passed the jobInfoId. But jobInfoId doesn't exist there in that format name

    //In the case if my jobInfo doesn't exist --> I will simply return notFound
    if(jobInfo == null) return notFound();

    //But in the case if it exists --> I need to receive accessToken from my hume by grabbing it directly after the jobInfo seems to be alright
    const accessToken = await fetchAccessToken({
        apiKey: env.HUME_API_KEY,
        secretKey: env.HUME_SECRET_KEY
    })
    //Next --> I will simply pass down my accessToken to my StartCall (for establishing connection)
    //also user and jobInfo
    return <VoiceProvider>
        <StartCall user = {user} jobInfo = {jobInfo} accessToken = {accessToken}/>

    </VoiceProvider>
} 



//Once I've hit the /new route --> I will be able to query the database for the jobInfo
async function getJobInfo(id: string, userId: string) {
    "use cache"
    cacheTag(getJobInfoIdTag(id));

    return db.query.JobInfoTable.findFirst({
        where: and(eq(JobInfoTable.id, id), eq(JobInfoTable.userId, userId))
    })
}