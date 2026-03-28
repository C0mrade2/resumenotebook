//This is gonna be a server component that will simply insert the data into the database

"use server" 
import { cacheTag } from "next/dist/server/use-cache/cache-tag";
import { getJobInfoIdTag } from "../jobInfos/dbCache";
import { getInterviewIdTag } from "./dbCache";
import { insertInterview, updateInterview as updateInterviewDb} from "./db";
import { getCurrentUser } from "@/services/clerk/lib/getCurrentUser";
import { db } from "@/drizzle/db";
import { and, eq } from "drizzle-orm";
import { InterviewTable, JobInfoTable } from "@/drizzle/schema";
import { generateAiInterviewFeedback } from "@/services/ai/interviews";


export async function createInterview({jobInfoId} : {jobInfoId: string}) : Promise <{error: true; message: string} | {error: false; id: string}> {
    //First of all --> we are going to check out whether the user is there and whether the jobInfo is there (depending on jobInfoId and userId)
    const {userId} = await getCurrentUser();
    if(userId == null) {
        return {
            error: true,
            message: "You do not have permission to do this"
        }
    } 
    //Now --> i want to query the database based on the jobInfoId and also the userId;
    //I want to check out whether the job is actually there (additional check)
    const jobInfo = await getJobInfo(jobInfoId, userId);
    if(jobInfo == null) {
        return {
            error: true,
            message: "You do not have permission to do this"
        }
    }
    //Now --> we will finally make a request to db in order to grab the object with userId and jobInfoId
    const interview = await insertInterview({jobInfoId, duration: "00:00:00"});
    return {error: false, id: interview.id}
}



//This client component stands for getting the info for updating interview
//Specifically --> my id (for interview) and also data object that contains props about humeChatId

export async function updateInterview(
    id: string,
    data : {
        humeChatId?: string
        duration? : string
    } 
) {
    //First of all --> checking whether userId is there (meaning user is there)
    const {userId, redirectToSignIn} = await getCurrentUser();
    if(userId == null) {
        return {
            error: true,
            message: "You do not have permission to do this"
        }
    } 




    //Then --> I have to understand whether I have any interview or not
    //I will do that by querying the datbase for my interview with my id (for that interview) and also with my userId (basically for my jobInfo that is connected to my interview as a foreign key)
    const interview = await getInterview(id, userId);


    //Checking out whether interview is there before even inserting our data into db
    if(interview == null) {
        return {
            error: true,
            message: "You don't have permission to do this"
        }
    }

    await updateInterviewDb(id, data)

    return {error: false}

}


export async function generateInterviewFeedback(interviewId: string) {
    const {userId, user, redirectToSignIn} = await getCurrentUser({allData: true});

    //Before even receiving the feedback on interview --> we need to check out whether user is there
    if(userId == null || user == null) {
        return {
            error: true,
            message: "You don't have permission to do this"
        }
    }
  

    //We also need to check out whether interview is there (meaning how can we even do feedback on that interview)
    //If we don't have it (same with updating it during the process of our interview)

    const interview = await getInterview(interviewId, userId);
    if(interview == null) {
        return {
            error: true,
            message: "You don't have permission to do this"
        }
    }
    //I also want to check out whether the humeChatId is there (because of the fact that humeChatId) will only
    //Be there as not null from our database in case if our current interview is finished
    //Because how can I even receive the feedback based on humeChatId if my web socket connection didn't handle the real materialistic data
    //from it to my humeChatId in order to have ability to --> have real data from which one we can do some sort feedbacking
    
    if(interview.humeChatId == null) {
        return {
            error: true,
            message: "Interview has not been completed yet",
        }
    }
    
    const feedback = await generateAiInterviewFeedback({
        humeChatId: interview.humeChatId,
        jobInfo: interview.jobInfo,
        userName: user.name
    })

    if(feedback == null) {
        return {
            error: true,
            message: "Failed to generate feedback"
        }
    }

    await updateInterviewDb(interviewId, {feedback});
    return {error: false}
}


async function getJobInfo(id: string, userId: string) {
    "use cache" //I will use cache in order to cache the query for the database next time we want to go for that specific jobInfoId interview
    cacheTag(getJobInfoIdTag(id))

    return db.query.JobInfoTable.findFirst({
        where: and(eq(JobInfoTable.id, id), eq(JobInfoTable.userId, userId))
    })
}

async function getInterview(id: string, userId : string) {
        //I also need to cache everything next time I will query for check whether interview is there
        "use cache"
        cacheTag(getInterviewIdTag(id))

        //I need to grab the interview that will go through filtration of checking
        //Whether the job is valid (jobInfo) by using the fact that I need the id of that jobInfo to be truthy
        //and userId to be truthy (meaning our jobInfo will correlate with our interview as superior)
        const interview = await db.query.InterviewTable.findFirst({
            where: eq(InterviewTable.id, id),
            with: { jobInfo: { columns: {id: true, userId: true, description: true, title: true, experienceLevel: true} }
            }
            //right here --> I need to also connect the row for the jobInfo (jobInfo row) 
            // that has the id of the job to be truthy and also the userId of that job to be truthy) --> meaning 
            // that the jobInfo that is superior database row data to that specific interview data is truthy
        })
        //Then --> I need to do checks (regarding my interview) --> meaning that things don't align

        if(interview == null) return null;

        cacheTag(getJobInfoIdTag(interview.jobInfo.id))
        
        if(interview.jobInfo.userId !== userId) return null;

        return interview;
         //Then --> I want to query db
}