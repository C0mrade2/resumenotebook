//here I am going to show up the toast
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const PLAN_LIMIT_MESSAGE = "PLAN_LIMIT"
export const PLAN_LIMIT_RATE = "RATE_LIMIT"

//I am going to show up the utility function for the toast
export function errorToast(message: string)  {
    if(message == PLAN_LIMIT_MESSAGE) {
        const toastId = toast.error("You have reached your plan limit", 
            { action: (
                <Button size="sm" asChild onClick={() => toast.dismiss(toastId)}> 
                <Link href="app/upgrade">Upgrade</Link>
                </Button>
            ) });
            return
    }
    if(message == PLAN_LIMIT_RATE) {
        toast.error("Woah! Slow down!",
            {
                description: "You are making too many requests. Please try again later",
            })
        return
    }


    toast.error(message)
}
