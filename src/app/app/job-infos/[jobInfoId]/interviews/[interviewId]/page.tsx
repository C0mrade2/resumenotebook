//This is the main component of my [interviewId]
//This component stands for specific interview

import { cacheTag } from "next/dist/server/use-cache/cache-tag";
import { getCurrentUser } from "@/services/clerk/lib/getCurrentUser";
import { notFound } from "next/navigation";
import { getInterviewIdTag } from "@/features/interviews/dbCache";
import { db } from "@/drizzle/db";
import { InterviewTable } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { getJobInfoIdTag } from "@/features/jobInfos/dbCache";
import { BackLink } from "@/components/BackLink";
import { SuspendedItem } from "@/components/SuspendedItem";
import { Skeleton, SkeletonButton } from "@/components/Skeleton";
import { formatDateTime } from "@/lib/formatters";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";
import { Suspense } from "react";
import { Loader2Icon } from "lucide-react";
import { condenseChatMessages } from "@/services/hume/lib/condenseChatMessages";
import { fetchChatMessages } from "@/services/hume/lib/api";
import { CondensedMessages } from "@/services/hume/components/CondensedMessages";
import { ActionButton } from "@/components/ui/action-button";
import { generateInterviewFeedback } from "@/features/interviews/actions";




//Once I've landed to my [interviewId] InterviewPage.tsx component --> i need to:
//-Check out whether I have any sort of interview at all. How? By simply grabbing my interviewId from my params first
//-And then having ability to query my database by first of all --> creating a constant of interview that will get userId
//from my header's (by auth()) and grabbing cookies. Once I've got it --> I will simply pass it down to async function that will check whether it exists
//Once I've got through this check --> I will go and query my database for my interview based on my id (interviewId) and that userId
//Once I've got my interview --> I will simply go and have an ability to create an actual div container

export default async function InterviewPage({params} : {params: Promise<{jobInfoId: string ;interviewId: string}>}) {



    const {jobInfoId, interviewId} = await params;
    const interview = getCurrentUser().then( async ({userId, redirectToSignIn}) => {
        if(userId == null) return redirectToSignIn();

        const interview = await getInterview(interviewId, userId);
        if(interview == null) return notFound();
        return interview;
    })


    //It will work in a such way:
    //I will have one big div (just for container). Inside of it I will have:
    //My -backlink to get back to interviews (all interviews)
    //My div for multiple things:
    //-Getting information out of my interview based on the interviewId and jobInfoId
    //-My interview (basically probably going through the information about that specific interview)

    return  <div className="container my-4 space-y-4">
        

        <BackLink href={`app/job-infos/${jobInfoId}/interviews`}>
        All Interviews
        </BackLink>

  
        <div className="space-y-6">
            <div className="flex gap-2 justify-between">

                <div className="space-y-2 mb-6">

                    <h1 className="text-3xl md:text-4xl">Interview: <SuspendedItem item = {interview} fallback = {<Skeleton className="w-48"/>} result={i => formatDateTime(i.createdAt)}/>  </h1>
                    
                    <p className="text-muted-foreground">
                        <SuspendedItem item = {interview} fallback={<Skeleton className="w-48"/> } result={i => i.duration}/>
                    </p>
                    
                </div>

                <SuspendedItem item={interview} fallback={<SkeletonButton className="w-32"/>} result={i => (
                    //todo --> feedback
                    i.feedback== null ? 
                        <ActionButton action={generateInterviewFeedback.bind(null, i.id)}></ActionButton> 
                     : (
<Dialog>
    <DialogTrigger asChild>
        {/* Добавляем явный variant="default" и принудительный класс для сохранения цвета */}
        <Button 
            variant="default" 
            className="bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
        >
            View Feedback
        </Button>
    </DialogTrigger> 
    <DialogContent className="md:max-w-3xl lg:max-w-4xl max-h-[calc(100%-2rem)] overflow-y-auto flex flex-col">
        <DialogTitle>Feedback</DialogTitle>
        <MarkdownRenderer>{i.feedback}</MarkdownRenderer>
    </DialogContent>
</Dialog>                    )
                    )
                }/>
            </div>
            <Suspense fallback={<Loader2Icon className="animate-spin size-24 mx-auto"/>}>
            <Messages interview = {interview}/>
            </Suspense>
        </div>
    </div>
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
            with: { jobInfo: { columns: {id: true, userId: true} }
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


//I sort of need an easy way to render messages in addition to my header section + feedback
//I need to receive my interview in order to grab the humeChatId of it.
//Next --> since I have my humeChatId, I can simply grab the messages by fetching chat condensed messages
//With that specific humeChatId for messages. Once I've got my messages --> I will go through condensedChatMessages operation to 
//Accumulate all the messages and later pass it down to my CondensedMessages client component.
async function Messages({
    interview
} : {interview: Promise <{humeChatId: string | null}>}) {


    //I need to get things:
    //-condensedMessages
    //-user (info about user for avatar later)
    //I also need the className (it will be set up on it's own)
    const {userId, user, redirectToSignIn} = await getCurrentUser({allData: true})
    if(user == null) return redirectToSignIn();

    const {humeChatId } = await interview;
    if(humeChatId == null) return notFound();


    //I need to grab the accumulated + fetched messages from my hume AI API in order to later pass them down to my CondensedMessages
    //With my humeChatId
    const condensedMessages = condenseChatMessages(await fetchChatMessages(humeChatId));

    return (
        <CondensedMessages messages={condensedMessages} user = {user} maxFft={0}  className="max-w-5x mx-auto"/>
    )
}