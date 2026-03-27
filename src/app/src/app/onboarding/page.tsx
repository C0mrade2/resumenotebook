//The section that stands for the onboarding 
//It consists of both --> server components (basically my command center) + client components
import { getCurrentUser } from "@/services/clerk/lib/getCurrentUser"
import { redirect } from "next/navigation";
import { OnboardingClient } from "./_client";


export default async function OnboardingPage() {
    
const { userId, user } = await getCurrentUser({ allData: true })
    if(userId == null) return redirect("/") //Redirect them to page if we didn't even had done anything when it comes to getting the sessioned userId 

    if(user!=null) return redirect("/app") //In the case if the user is already created and all that

    return <div className="container flex flex-col items-center justify-center h-screen gap-4">
        <h1 className="text-4xl">Creating your account...</h1>
        <OnboardingClient userId = {userId}/> 
    </div>
}
