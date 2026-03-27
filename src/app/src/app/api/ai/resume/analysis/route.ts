import { db } from "@/drizzle/db";
import { JobInfoTable } from "@/drizzle/schema";
import { getJobInfoIdTag } from "@/features/jobInfos/dbCache";
import { analyzeResumeForJob } from "@/services/ai/resume/ai";
import { getCurrentUser } from "@/services/clerk/lib/getCurrentUser"
import { and, eq } from "drizzle-orm";
import { cacheTag } from "next/dist/server/use-cache/cache-tag";


export async function POST(req: Request) {


    //Since we are currently in our server component and not the client one (data traveled through browser to server from client to server basically)
    //We need to do different format when it comes to making a response
    const {userId} = await getCurrentUser();
    if(userId == null) {
        //In case if there's no user authorized --> I will return the response of message + status of 401
        return new Response("You are not logged in", {status: 401})
    }

    //Once I've received the request --> I need to check out whether the userId is there (meaning we can check whether user is authorized or not)

    //Then --> I'd like to await to get the formData object that has 2 props that are entry props with their own indicator within that big formData object
    //So in order to get those entry props out of my formData object --> I'd like to get it by it's indicative name
    
    const formData = await req.formData();
    //Right here --> we are getting the resumeFile and the jobInfoId from the formData object
    //By its indicative name
    const resumeFile = formData.get("resumeFile") as File;
    const jobInfoId = formData.get("jobInfoId") as string;

    //In case if both entry props of jobInfoId and resumeFile are not there --> i'd like to say that bro
    //the data is not valid
    if(!resumeFile || !jobInfoId) {
        return new Response("Invalid request", {status: 400})
    }

    //#HERE WE ARE ADDING ADDITIONAL CHECK BEFORE CALLING THE FUNCTION THAT WILL TAKE CARE OF
    //MAKING AN LLM REQUEST LATER
    //Also --> we are also checking for the resumeFile for its size (additional check) 
    if(resumeFile.size > 10 * 1024 * 1024) {
        return new Response("File size exceeds 10MB limit", {status: 400})
    }

    const allowedTypes = [
        "application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/plain",
]
    if(!allowedTypes.includes(resumeFile.type)) {
        return new Response("Please upload a PDF, Word document, or text file", {status: 400})
    }
    
    const jobInfo = await getJobInfo(jobInfoId, userId);

    if(jobInfo == null) {
        return new Response("You do not have permission to do this", {status: 403})
    }

    //SETTING UP THE PERMISSIONS LIMIT/RATE LIMIT HERE
    //SETTING UP THE PERMISSIONS LIMIT/RATE LIMIT HERE
    //SETTING UP THE PERMISSIONS LIMIT/RATE LIMIT HERE
    //SETTING UP THE PERMISSIONS LIMIT/RATE LIMIT HERE


    //CALLING OUR ACTUAL AI FUNCTION RIGHT HERE FOR IT TO MAKE A REQUEST TO LLM.
    const res = await analyzeResumeForJob({
        resumeFile,
        jobInfo,
    })

    return res.toTextStreamResponse()
    
}



async function getJobInfo(id: string, userId: string) {
    "use cache"
    cacheTag(getJobInfoIdTag(id))

    return db.query.JobInfoTable.findFirst({
        where: and(eq(JobInfoTable.id, id), eq(JobInfoTable.userId, userId))
    })
}