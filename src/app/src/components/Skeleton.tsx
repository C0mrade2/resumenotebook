import { cn } from "@/lib/utils" //cn right here --> being used to connect the existing style with an external ones

//Right here --> we are passing things from SkeletonButton to our Skeleton


//Фундамент (core base)
export function Skeleton({className} : {className?: string}) {
    return <span className={cn("animate-pulse bg-muted rounded h-[1.25em] w-full max-w-full inline-block align-bottom", className)}>
    </span>
}


export  function SkeletonButton({className} : {className?: string}) {
    return <Skeleton className={cn("h-9", className)}/> 
}