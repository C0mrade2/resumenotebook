import { ArrowRightIcon, Loader, Loader2Icon, PlusIcon } from "lucide-react"
import { Suspense } from "react"
import { getCurrentUser } from "@/services/clerk/lib/getCurrentUser"
import { db } from "@/drizzle/db"
import { eq } from "drizzle-orm"
import { JobInfoTable } from "@/drizzle/schema"
import { desc } from "drizzle-orm"
import { cacheTag } from "next/dist/server/use-cache/cache-tag"
import { getJobInfoIdTag, getJobInfoUserTag } from "@/features/jobInfos/dbCache"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import JobInfoForm from "@/features/jobInfos/components/JobInfoForm"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { formatExperienceLevel } from "@/features/jobInfos/lib/formatters"


//Right here --> it's a smart container my JobInfos (command center for my Jobs --> getting jobs/userId
//and then based on that information --> do HTML string handling to browser (from my command center of JobInfos))/Meaning renderings
export default function AppPage() {
      return(
      <Suspense fallback={<div className="h-screen-header flex items-center justify-center">
            <Loader2Icon className="size-24 animate-spin">
            </Loader2Icon>
      </div>}>
      <JobInfos />
      </Suspense>
      )
}

//Right here --> it's a command center for my JobInfos specifically  
//It's a regulator for my jobs of app
//It's going to call the auth out of it in order to query userId
//If there's no user --> it will just simply return NoJobInfos
async function JobInfos() {
      const { userId, redirectToSignIn } = await getCurrentUser(); //I need to grab the userId, that's why I don't need to set up the getCurrentUser({allData: true})

      if(userId==null) return redirectToSignIn();
      const jobInfos = await getJobInfos(userId);
      if (jobInfos.length===0) {
            return <NoJobInfos />
      }
//First of all --> I have to create a div that is gonna be container of my entire page (whatever after navbar)

//I will have 2 div containers: 
//1 for the text of "Select a job description" and
//button that will contain the link and also the icon with wording of "Select a job description"
//2 for the creation of brand new container that will hold the job objects itself
//I will go through the jobInfos and I will then assign links that will have the href of app/job-infos/jobInfo.id
//And also the internal card itself (what is inside --> information about job)



return <div className="container my-4">
      
            <div className="flex gap-2 justify-between mb-6"> 
                  <h1 className="text-3xl md:text-4xl lg:text-5xl">
                        Select a job description 
                  </h1>
                  <Button asChild>
                        <Link href="/app/job-infos/new">
                        <PlusIcon />
                        Create Job Description
                        </Link>
                  </Button>
            </div>


            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 has-hover:*:not-hover:opacity-70">
                  {jobInfos.map((jobInfo) => (
                        <Link className="hover:scale-[1.02] transition-[transform_opacity] " href={`/app/job-infos/${jobInfo.id}`} key = {jobInfo.id}>
                              <Card className="h-full">
                                    <div className="flex items-center justify-between h-full">
                                          <div className="space-y-4 h-full">
                                                <CardHeader>
                                                      <CardTitle className="text-lg">
                                                      {jobInfo.name}
                                                      </CardTitle>
                                                </CardHeader>
                                                <CardContent className="text-muted-foreground line-clamp-3">
                                                      {jobInfo.description}
                                                </CardContent>
                                                <CardFooter className="flex gap-2">
                                                      <Badge variant ="outline">
                                                            {formatExperienceLevel(jobInfo.experienceLevel)}
                                                      </Badge>
                                                      {jobInfo.title && (
                                                            <Badge variant="outline">{jobInfo.title}</Badge>
                                                      )}
                                                </CardFooter>
                                          </div>
                                          <CardContent>
                                                <ArrowRightIcon className="size-6"/>
                                          </CardContent>
                                    </div>
                              </Card> 
                        </Link>
                  ))}
                  
                  <Link className="transition-opacity" href="/app/job-infos/new">
                  <Card className="h-full flex items-center justify-center border-dashed border-3 bg-transparent hover:border-primary/50 transition-colors shadow-none">
                  <div className="text-lg flex   items-center gap-2">
                        <PlusIcon className="size-6"/>
                        New Job Description 
                  </div>
                  </Card>
                  </Link>
            </div>



      </div>;
      //After this --> we also have to render div of classname grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
}


//Card element --> box for the entire form. This is sort of box that holds my entire form (it contains the rounded corners, subtle shadow, background
//flex flex-col gap-6 was made to keep internal sections of my not crowded)
//CardContent --> this is the element that creates the padding for my form elements. I made it to make sure that I can
//Simply keep all my form elements from touching the border  


//THE CLEAR PURPOSE OF NoJobInfos --> being the visual container that has the ability to hold
//It might contain the welcoming message but that's not the main purpose
//JobInfoForm client component (and from that client component I will be creating a design for my entire Form).
//+From the JobInfoForm client component --. 
function NoJobInfos() {
      return (
            <div className="container my-4 max-w-5xl">
                  <h1 className="text-3xl md:text-4xl lg:text-5xl mb-4">Welcome to ResumeNotebook</h1>
                  <p className="text-muted-foreground mb-8">To get started, enter information about the type of job you are wanting to apply for. This can be specific information copied directly from a job listing or general information such as the tech stack you want to work in. The more specific you are in the description the closer the test interviews will be to the real thing.</p>
                  <Card>
                        <CardContent>
                              <JobInfoForm />
                        </CardContent>
                  </Card>
            </div>
      )
}


//Right here --> I am querying the database by using db (constant to talk with database (for drizzle))
//I have to query database to get the jobs and store them in the cache 
async function getJobInfos(userId: string) {
      "use cache"
      cacheTag(getJobInfoUserTag(userId))

      return db.query.JobInfoTable.findMany({
            where: eq(JobInfoTable.userId, userId),
            orderBy: desc(JobInfoTable.updatedAt)
      })
}
