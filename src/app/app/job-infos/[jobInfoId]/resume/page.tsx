import { db } from "@/drizzle/db";
import { JobInfoTable } from "@/drizzle/schema";
import { getJobInfoIdTag } from "@/features/jobInfos/dbCache";
import { Loader2Icon } from "lucide-react";
import { cacheTag } from "next/dist/server/use-cache/cache-tag";
import { Suspense, use } from "react";
import { eq, and } from "drizzle-orm";
import { JobInfoBackLink } from "@/components/JobInfoBackLink";
import { ResumePageClient } from "./_ResumePageClient";

export default async function ResumePage({params} : {params: Promise<{jobInfoId: string}>}) {

    //First of all --> we should really know that the jobInfoId that comes up in the params
    //Always comes up as the prop in its own object 
    const {jobInfoId} = await params;

    //Then --> we have to set up the Suspense mechanism. In that specific mechanism --> we are going to
    //Make some loading during the process of getting our jobInfoId to our SuspendedComponent 
    return (
        <div className="container my-4 space-y-4 h-screen-header flex flex-col items-start">
            <JobInfoBackLink jobInfoId = {jobInfoId}/> 
        <Suspense fallback = {<Loader2Icon className="animate-spin size-24 m-auto"/>}>
        <SuspendedComponent jobInfoId = {jobInfoId}/>
        </Suspense>
        </div>


    )
}


//From my SuspendedComponent. I need to query my database for the jobInfo, in addition to that --> I also need to get the userId out of my header

async function SuspendedComponent({jobInfoId}: {jobInfoId: string}) {

    //Right here --> we will have rate/permissions setup (whether user can actually do resume analysis)


    //After setting up the permissions/rate functionality before going into the main client component
    //I have to set up the client component (main one) for the resume 
    return <ResumePageClient jobInfoId={jobInfoId}/>
}
//Querying DB
async function getJobInfo(id: string, userId: string) {

    "use cache"
    cacheTag(getJobInfoIdTag(id))

    //Right here --> I am querying my database for the jobInfo based on the JobInfoTable for that specific id of the job and userId of user
    return db.query.JobInfoTable.findFirst({
        where: and(eq(JobInfoTable.id, id), eq(JobInfoTable.userId, userId))
    })
}