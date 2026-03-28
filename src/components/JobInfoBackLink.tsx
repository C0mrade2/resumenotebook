import { cn } from "@/lib/utils";
import { BackLink } from "./BackLink";
import { Suspense } from "react";
import { cacheTag } from "next/dist/server/use-cache/cache-tag";
import { getJobInfoIdTag } from "@/features/jobInfos/dbCache";
import { db } from "@/drizzle/db";
import { JobInfoTable } from "@/drizzle/schema";
import { eq } from "drizzle-orm";



export function JobInfoBackLink({jobInfoId, className} : { jobInfoId: string, className?: string}) {
    return <BackLink href = {`/app/job-infos/${jobInfoId}`} className={cn("mb-4", className)}>
        <Suspense fallback = "Job Description">
            <JobName jobInfoId={jobInfoId}/>
        </Suspense>
    </BackLink>
}


//The entire purpose of the component below is to have an ability to 


//Right here --> the process of getting that name (or maybe not which is less likely)
async function JobName({jobInfoId} : {jobInfoId: string}) {
    const jobInfo = await getJobInfo(jobInfoId)
    //Here --> I am returning jobInfo?.name
    return jobInfo?.name ?? "Job Description"
}


//Right here --> I will query the database to just get all the dat 
async function getJobInfo(id: string) {
    "use cache"
    cacheTag(getJobInfoIdTag(id));

    return db.query.JobInfoTable.findFirst({
        where: eq(JobInfoTable.id, id)
    })
}