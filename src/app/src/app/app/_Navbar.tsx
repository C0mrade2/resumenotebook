//This is my client component which is called Navbar.
//This is the client component that has two things --> login/logout functionality + account functionality
//It also has the Theme functionality inside of it's navbar element 
//That specific component is the classic component that makes a bridge for the gap
//Between my UI and but also the clerk authentication process (auth) Clerk provider




"use client"

import { BookOpenIcon, BrainCircuitIcon, FileSlidersIcon, LogOut, SpeechIcon, User } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ThemeToggle } from "@/components/ThemeToggle"
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Link from "next/link"
import { SignOutButton, useClerk } from "@clerk/nextjs"
import { UserAvatar } from "@/features/users/components/UserAvatar" //Here I am importing the user avatar component
//From my src/components/UserAvatar.tsx
import { useParams, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"

const navLinks = [
  {name: "Interviews", href: "interviews", Icon: SpeechIcon},
  {name: "Questions", href: "questions", Icon: BookOpenIcon},
  {name: "Resume", href: "resume", Icon: FileSlidersIcon},
]

export function Navbar({ user }: { user: { name: string; imageUrl: string } }) {
  //Right here --> we have the openUserProfile
  
  const { openUserProfile } = useClerk()
  //This openUserProfile functionality is added by ClerkProvider
  //First of all --> our Clerk SDK that lives in browser is sending requests to cloud clerk API (clerk server)
  //After this --> clerk server erases or either updates the user in the row and sends
  //In response to this --> we are receiving a response from our clerk server
  //Due to this response. Our clerk provider updates or deletes session.
  //Clerk Provider also then changes its internal state to either making userId as null or have it working
  //By the time, during the same process --> other stuff happens that we are adding users to db or deleting them 
  //(based on the type of event tho)

  const {jobInfoId} = useParams(); //This is the current jobInfoId id (basically id for my job).
  
  const pathName = usePathname();

  return (
    <nav className="h-header border-b">
      <div className="container flex h-full items-center justify-between">
        {/* Left side - Logo and App Name */}
        <Link href="/app" className="flex items-center gap-2">
          <BrainCircuitIcon className="size-8 text-primary" />
          <span className="text-xl font-bold">ResumeNotebook</span>
        </Link>


        {/* Right side - Theme Toggle and User Menu */}
        <div className="flex items-center gap-4">
          
          {typeof jobInfoId === "string" && (
            navLinks.map(({ name, href, Icon }) => {
              const hrefPath = `/app/job-infos/${jobInfoId}/${href}`
              const isActive = pathName === hrefPath
              return (
                <Button variant={pathName === hrefPath ? "secondary" : "ghost" } key={name} asChild className="cursor-pointer max-md:hidden"> 
              <Link  href={hrefPath}>
                <Icon/>
                {name}
              </Link>
                </Button>
              )
            })
          )}

          <ThemeToggle />

          <DropdownMenu>

            <DropdownMenuTrigger>
              <UserAvatar user = {user}/>
            </DropdownMenuTrigger>
            
            <DropdownMenuContent align="end" className="w-56">

              <DropdownMenuItem onClick={() => openUserProfile()}>
                <User className="mr-2  " />
                <span>Profile</span>
              </DropdownMenuItem>

              <SignOutButton>
              <DropdownMenuItem>
                     <LogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
              </SignOutButton>
              
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  )
}