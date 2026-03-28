//This section right here stands for the core of my entire /app route
//I'd say it's a command center of my entire /app route



//By the time when the request hits the middleware --> Our ClerkProvider will read the session token
//And also the headers 

//Next --> it will allow our /app or /onboarding routes to actually get the userId out of our session token
//Specifically --> in the part of server components (partly his part and partly our part)

import { getCurrentUser } from "@/services/clerk/lib/getCurrentUser"
import { redirect } from "next/navigation";
import {ReactNode} from "react"
import { Navbar } from "./_Navbar";


export default async function AppLayout({children}: {children: ReactNode}) {
    

    //Right here --> we are getting our userId and probably also the user
    const { userId, user } = await getCurrentUser({ allData: true })
    //I am checking whether my userId is actually there
    //Meaning I want to see if the session token connection is still there
    //Between my ClerkProvider and also clerk servers
    if(userId == null) return redirect("/") //Redirect them to home if we didn't even had done anything when it comes to getting the sessioned userId 

    //If I didn't get the data out of my database
    //I will go back to /onboarding and I will query database over and over again
    if(user==null) return redirect("/onboarding") //Re-direct them to the user just to get all this data and query database over and over again

    //Navbar --> My actual navbar
    // {children} --> Page (what person sees)
    return (<>
    <Navbar user = {user}/>
    {children}
    </> )
}
