import { Card, CardContent } from "@/components/ui/card";
import {JobInfoBackLink} from "@/components/JobInfoBackLink";
import { Suspense } from "react";
import JobInfoForm from "@/features/jobInfos/components/JobInfoForm";
import { Loader2Icon } from "lucide-react";
import { getCurrentUser } from "@/services/clerk/lib/getCurrentUser";
import { notFound } from "next/navigation";
import { getJobInfoIdTag } from "@/features/jobInfos/dbCache";
import { cacheTag } from "next/dist/server/use-cache/cache-tag";
import { db} from "@/drizzle/db";
import { JobInfoTable } from "@/drizzle/schema";
import { and, eq } from "drizzle-orm";

//Right here --> I am going to query the database by grabbing the userId + jobInfoId out of my params object where my nextjs put the jobInfoId



//The reason why I want to put the async function to my JobInfoNewPage --> prevent my entire app from crashing
//when I will be grabbing the jobInfoId out of my params (by processing it using await)
export default async function JobInfoNewPage({params} : {params : Promise<{jobInfoId: string}>}) {
    const {jobInfoId} = await params;
    return (
        <div className="container my-4 max-w-5xl space-y-4">

            <JobInfoBackLink jobInfoId={jobInfoId}/>

            <h1 className="text-3xl mid:text-4xl">Edit Job Description</h1>
            
            <Card>
                <CardContent>
                    <Suspense fallback = {<Loader2Icon className="size-24 animate-spin mx-auto"/>}>
                    <SuspendedForm jobInfoId={jobInfoId}/>
                    </Suspense>
                </CardContent>
            </Card>
        </div>
    )
}


//I will create a component of SuspendedForm. That specific component is going to accept the JobInfoId in order to later --> have an overall ability to


//The suspended form is going to work in the same way as the JobinfoForm --> but in that moment, I will also query the db to grab the jobInfo 
//And simply pass it down to my JobInfoForm as an object
async function SuspendedForm({jobInfoId}: {jobInfoId: string}) {
    //First of all --> I have to grab the userId and check out whether user is there
    const {userId, redirectToSignIn} = await getCurrentUser();
    if(userId==null) return redirectToSignIn();
    //Then --> I will simply grab the jobInfo based on the jobInfoId that I have now + userId that I've queried through server component
    //so it's gonna be possible for me to grab the jobInfo and simply pass it down to my JobInfoForm (client component)
    const jobInfo = await getJobInfo(jobInfoId, userId) 
    if(jobInfo == null) return notFound();

    return <JobInfoForm jobInfo = {jobInfo}/>
}


async function getJobInfo(id: string, userId: string) {
    "use cache"
    cacheTag(getJobInfoIdTag(id));

    return db.query.JobInfoTable.findFirst({
        where: and(eq(JobInfoTable.id, id), eq(JobInfoTable.userId, userId))
    })
}