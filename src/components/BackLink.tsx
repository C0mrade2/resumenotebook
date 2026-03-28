import { Button } from "./ui/button" //I have to import the Button
import { cn } from "@/lib/utils" //I also have to import the cn
import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"


//Those are insiding of my BackLink components (it has a style + asChild and variant attributes + className)
//I will render the children (which is my React.ReactNode type and it basically renders the children that was passed)
//In our case (Dashboard)
//I will also add the href functionality and the classname for that one
export function BackLink({href, children, className} : {href: string, children: React.ReactNode, className?: string}) {
    return (
        <Button asChild variant="ghost" size="sm" className={cn("-ml-3")}>
            <Link href={href} className="flex gap-2 items-center text-sm text-muted-foreground">
            {children}
            <ArrowLeftIcon/>
            </Link>
        </Button>
    )
}