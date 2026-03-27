import { Loader2Icon } from "lucide-react";
import { Suspense } from "react";
import { JobInfoBackLink } from "@/components/JobInfoBackLink";
import { SuspendedItem } from "@/components/SuspendedItem";
import { cacheTag } from "next/dist/server/use-cache/cache-tag";
import { db } from "@/drizzle/db";
import { and, eq, isNotNull, desc } from "drizzle-orm";
import { InterviewTable } from "@/drizzle/schema";
import { getCurrentUser } from "@/services/clerk/lib/getCurrentUser";
import { getJobInfoIdTag } from "@/features/jobInfos/dbCache";
import { getInterviewJobInfoTag } from "@/features/interviews/dbCache";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { Card, CardDescription } from "@/components/ui/card";
import { CardHeader } from "@/components/ui/card";
import { CardTitle } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { CardFooter } from "@/components/ui/card";
import { formatExperienceLevel } from "@/features/jobInfos/lib/formatters";
import { Badge } from "@/components/ui/badge";
import { ArrowRightIcon } from "lucide-react";
import { formatDateTime } from "@/lib/formatters";



//We have our InterviewsPage
export default async function InterviewsPage({
    params
} : {params: Promise<{jobInfoId: string}>}) {

    const {jobInfoId} = await params;


    //Right here --> we are essentially rendering JobInfoBackLink
    //We are also rendering the Suspense component that's going to show up the fallback of Loader2Icon
    //By the time when our react hits the SuspendedPage, we have the functionality of fetch simulation.
    //That specific fetch simulation is going to prevent our entire function of SuspendedPage from rendering anything.
    //In addition to that, because of it --> our Suspense component (which is very rare to render --> will be rendered cuz of this "visualization")
    return (
        <div className="container py-4 gap-4 h-screen-header flex flex-col items-start">
            <JobInfoBackLink jobInfoId = {jobInfoId}/>

            <Suspense fallback={<Loader2Icon className="size-24 animate-spin m-auto"/>}>
                <SuspendedPage jobInfoId = {jobInfoId}>

                </SuspendedPage>
            </Suspense>
        </div>
    )

    }



//Right here --> I am going to pass down my jobInfoId to my Suspended Page to have an ability to query database
//Before even passing down existing parameters to my real client component that will do the job
async function SuspendedPage({
    jobInfoId
} : {jobInfoId: string}) {
    //An example of visualization --> prevents our SuspendedPage from working for 2 seconds

    await new Promise(resolve => setTimeout(resolve, 2000));

    const { userId, redirectToSignIn } = await getCurrentUser();
    if(userId == null) return redirectToSignIn();

    const interviews = await getInterviews(jobInfoId, userId)
    if(interviews.length === 0) {
        return redirect(`/app/job-infos/${jobInfoId}/interviews/new`)
    }



    //we will have two things --> our header section that has an ability to create a new interview and also description for interviews (general)
    //We will also go through every single card as possible for our interviews so far ()
return <div className="space-y-6 w-full">


            <div className="flex gap-2 justify-between"> 
                  <h1 className="text-3xl md:text-4xl lg:text-5xl">
                        Interviews 
                  </h1>
                  <Button asChild>
                        <Link href={`/app/job-infos/${jobInfoId}/interviews/new`}>
                        <PlusIcon />
                        New Interview
                        </Link>
                  </Button>
            </div>


 
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 has-hover:*:not-hover:opacity-70">
            <Link className="transition-opacity" href={`/app/job-infos/${jobInfoId}/interviews/new`}>
                  <Card className="h-full flex items-center justify-center border-dashed border-3 bg-transparent hover:border-primary/50 transition-colors shadow-none">
                  <div className="text-lg flex   items-center gap-2">
                        <PlusIcon className="size-6"/>
                        New interview 
                  </div>
                  </Card>
            </Link>

                  
                  
                  
                  {interviews.map((interview) => (
                        <Link className="hover:scale-[1.02] transition-[transform_opacity] " href={`/app/job-infos/${jobInfoId}/interviews/${interview.id}`} key = {interview.id}>
                              <Card className="h-full">
                                    <div className="flex items-center justify-between h-full">
                                                <CardHeader className="gap-1 flex-grow">
                                                      <CardTitle className="text-lg">
                                                      {formatDateTime(interview.createdAt)}
                                                      </CardTitle>
                                                      <CardDescription className="">
                                                        {interview.duration}
                                                      </CardDescription>
                                                </CardHeader>
                                          <CardContent>
                                                <ArrowRightIcon className="size-6"/>
                                          </CardContent>
                                    </div>
                              </Card> 
                        </Link>
                  ))}
                  
            </div>



      </div>;
      //After this --> we also have to render div of classname grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6


    //After this --> we will simply render jobInfoId with the text behind it 
}

//Right here --> we are going to set up the interview queries (for db queries)


//Right here --> I am doing queries in order to find every single interview possible
//With also the matreshka data attaching every single jobInfo (specifically info about job by going through userId )
async function getInterviews(jobInfoId: string, userId: string) {
    "use cache"
    cacheTag(getInterviewJobInfoTag(jobInfoId));
    //I am also caching my jobInfo in order to have an ability to not query db too much and just grab data easily
    cacheTag(getJobInfoIdTag(jobInfoId))

    const data = await db.query.InterviewTable.findMany({
        where: and(eq(InterviewTable.jobInfoId, jobInfoId), //This helps us grab the row from InterviewTable based on the jobInfoId
        isNotNull(InterviewTable.humeChatId)), //This helps us make sure that our humeChatId will not be null

        //This one is being used to connect my jobInfo database table with my interviews table
        //So I will have a constant for arrays that will contain the "matreshka style object (object with relation to other object)" 
        with: {jobInfo: {columns: {userId: true}}},
        orderBy: desc(InterviewTable.updatedAt) //This helps us query the rows based on descending order
    })
    return data.filter(interview => interview.jobInfo.userId === userId)
}