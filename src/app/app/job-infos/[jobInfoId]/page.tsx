import { BackLink } from "@/components/BackLink"
import Link from "next/link"
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription} from "@/components/ui/card"
import { ArrowRightIcon } from "lucide-react"
import { PlusIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { formatExperienceLevel } from "@/features/jobInfos/lib/formatters"
import { getCurrentUser } from "@/services/clerk/lib/getCurrentUser"
import { getJobInfoIdTag } from "@/features/jobInfos/dbCache"
import { cacheTag } from "next/dist/server/use-cache/cache-tag"
import { db } from "@/drizzle/db"
import { eq, and } from "drizzle-orm"
import { JobInfoTable } from "@/drizzle/schema"
import { notFound } from "next/navigation"
import { SuspendedItem } from "@/components/SuspendedItem"
import { Skeleton } from "@/components/Skeleton"



const options = [
      {
            label: "Answer Technical Questions",
            description: "Challenge yourself with practice questions tailored to your job description.",
            href: "questions"
      },
            {
            label: "Practice Interviewing",
            description: "Simulate a real interview with AI-powered mock interviews.",
            href: "interviews"
      },
            {
            label: "Refine Your Resume",
            description: "Get expert feedback on your resume and improve your chances of landing an interview.",
            href: "resume"
      },
       {
            label: "Update Job Description",
            description: "This should only be used for minor updates.",
            href: "edit"
      }
]


export default async function JobInfoPage({params} : {params: Promise<{jobInfoId: string}>}) {
      const {jobInfoId} = await params;


      //Right here --> I am using the variable shadowing
      //Everything inside of the then block (specifically --> My anonymous function of userId)
      //My anonymous async function will specifically grab the userId and redirectToSignIn from the getCurrentUser callback comp due to .then block
      //And from this anonymous function --> we will start our operations of checking our userId, getting jobInfo with jobInfoId and userId and also checking jobInfo
      //After that --> we will pass everything to our jobInfo
      const jobInfo = getCurrentUser().then(
            async ({ userId, redirectToSignIn }) => {
                  if (userId == null) return redirectToSignIn()
            const jobInfo = await getJobInfo(jobInfoId, userId)
              if (jobInfo == null) return notFound()
                  return jobInfo
            }
      )

return <div className="container my-4 space-y-4"> 
    <BackLink href="/app">
    Dashboard
    </BackLink>

<div className="space-y-6">
      

      <header className="space-y-4">
            <div className="space-y-2">

                  <h1 className="text-3xl md:text-4xl">
                        <SuspendedItem item={jobInfo} fallback={<Skeleton className="w-48"/>} result={jobInfo => jobInfo.name}/>
                  </h1>

                  <div className="flex gap-2">
                        <SuspendedItem item={jobInfo} fallback={<Skeleton className="w-12"/>} result={jobInfo =>    (                     
                        <Badge variant="secondary">
                              {formatExperienceLevel(jobInfo.experienceLevel)}
                        </Badge>)}/>

                        <SuspendedItem item={jobInfo} fallback={null} result={jobInfo =>   {
                              return jobInfo.title && <Badge variant="secondary">{jobInfo.title}</Badge>}} />               
                  </div>

            </div>
            
            <p className="text-muted-foreground line-clamp-3">
                  <SuspendedItem item={jobInfo} fallback={<Skeleton className="w-96"/>} result = {jobInfo => jobInfo.description}/>

            </p>
    </header>



<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 has-hover:*:not-hover:opacity-70">
      {options.map(option => (
            <Link className="hover:scale-[1.02] transition-[transform,opacity]"
            href={`/app/job-infos/${jobInfoId}/${option.href}`}
            key={option.href}>
                  <Card className="h-full flex items-start justify-between flex-row">
                        <CardHeader className="flex-grow">
                              <CardTitle>{option.label}</CardTitle>
                              <CardDescription>{option.description}</CardDescription>
                        </CardHeader>
                              <CardContent>
                                    <ArrowRightIcon className="size-6" />
                              </CardContent>
                  </Card>
            </Link>
      ))}
      </div>

</div>
      </div>
}


async function getJobInfo(id: string, userId: string) {
      "use cache"
      cacheTag(getJobInfoIdTag(id))

      return db.query.JobInfoTable.findFirst({
            // ИСПРАВЛЕНИЕ: вторая часть условия должна проверять колонку userId
            where: and(eq(JobInfoTable.id, id), eq(JobInfoTable.userId, userId))
      })
}