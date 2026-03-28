//This server component was made to do couple of things:
//Once we've received the data in the object (by using our zod revolver) --> we need to do some additional checks
//Before passing it down to our insertJobInfo function (which is going to insert all the data that we've got database)

"use server"
import { insertJobInfo } from "./db"

import { cacheTag } from "next/dist/server/use-cache/cache-tag"
import z from "zod"
import { jobInfoSchema } from "./schemas"
import { getCurrentUser } from "@/services/clerk/lib/getCurrentUser"
import { updateJobInfo as updateJobInfoDb } from "./db"
import { redirect } from "next/navigation"
import { getJobInfoIdTag } from "./dbCache"
import { db } from "@/drizzle/db"
import { and } from "drizzle-orm"
import { eq } from "drizzle-orm"
import { JobInfoTable } from "@/drizzle/schema"


export async function createJobInfo(unsafeData: z.infer<typeof jobInfoSchema>)  {
    //Once I've received all of my unsafeData, I need to check whether the userId is there (meaning the session userId string token)
    //I am going to use the getCurrentUser(I) function to just grab the userId and check out whether the session is there so I can use userId to later create a row in the database
    const {userId} = await getCurrentUser();
    if(userId == null) {
        return {
            error: true,
            message: "You don't have permission to do this"
        }
    }

    //Once I've got everything, I have to do additional checks (I have to safely parse my unsafeData by using the jobInfoSchema (zod revolver))
    const {success, data} = jobInfoSchema.safeParse(unsafeData);
    
    if(!success) {
        return {
            error: true,
            message: "Invalid job data"
        }
    }

    //After this, I can actually take my data (everything from there) and the userId
    const jobInfo = await insertJobInfo({ ...data, userId})

    //After inserting the job Info based on the userId (from the header cookies) and data
    //I will re-direct to the job-infos available 
    redirect(`/app/job-infos/${jobInfo.id}`)
}


export async function updateJobInfo(id: string, unsafeData: z.infer<typeof jobInfoSchema>)  {
    //Once I've received all of my unsafeData, I need to check whether the userId is there (meaning the session userId string token)
    //I am going to use the getCurrentUser(I) function to just grab the userId and check out whether the session is there so I can use userId to later create a row in the database
    const {userId} = await getCurrentUser()
    if(userId == null) {
        return {
            error: true,
            message: "You don't have permission to do this"
        }
    }
    //Once I've got everything, I have to do additional checks (I have to safely parse my unsafeData by using the jobInfoSchema (zod revolver))
    const {success, data} = jobInfoSchema.safeParse(unsafeData);

    if(!success) {
        return {
            error: true,
            message: "Invalid job data"
        }
    }

    const existingJobInfo = await getJobInfo(id, userId)
    if(existingJobInfo == null) {
        return {
            error: true,
            message: "You don't have permission to do this"
        }
    }

    //After this, I can actually take my data (everything from there) and the userId
    const jobInfo = await updateJobInfoDb(id, data)

    //After inserting the job Info based on the userId (from the header cookies) and data
    //I will re-direct to the job-infos available 
    redirect(`/app/job-infos/${jobInfo.id}`)
}

async function getJobInfo(id: string, userId: string) {
  "use cache"
  cacheTag(getJobInfoIdTag(id))

  return db.query.JobInfoTable.findFirst({
    where: and(eq(JobInfoTable.id, id), eq(JobInfoTable.userId, userId))
  })
}
