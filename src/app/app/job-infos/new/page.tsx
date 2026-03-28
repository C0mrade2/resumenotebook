import { Card, CardContent } from "@/components/ui/card";
import JobInfoForm from "@/features/jobInfos/components/JobInfoForm";
import { BackLink } from "@/components/BackLink";


//This specific component of /new was made to create brand new jobs 


export default function JobInfoNewPage() {
    return (
        <div className="container my-4 max-w-5xl space-y-4">
            <BackLink href="/app">Dashboard</BackLink>
            <h1 className="text-3xl mid:text-4xl">Create New Job Description</h1>
            
            <Card>
                <CardContent>
                    <JobInfoForm />
                </CardContent>
            </Card>
        </div>
    )
}