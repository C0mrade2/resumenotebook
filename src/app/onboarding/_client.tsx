"use client"

import { Loader2Icon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useRef } from "react"
import { getUser } from "@/features/users/actions"

export function OnboardingClient({ userId }: { userId: string }) {
    const router = useRouter()
    const isRedirecting = useRef(false) // Чтобы не вызывать редирект несколько раз

    //Once we get to our _client.tsx client component of our /onboarding logic. We have to render out the "Setting up profile" and etc
    //Once we are done with that --> we will simply go to our logic of the useEffect, and inside of the useEffect --> I am going to call the checkUserStatus
    //In order to start the operation of querying my database for my userId and user. Specifically, I am going to start it up by, at the same time setting up the timing and the operation of checkUserStatus
    //For the operation of checkUserStatus --> I will simply check out whether the isRedirecting.current is actually truthy or falsy. In case if falsy --> I will basically lock the algorithm and my logic will then proceed to my try/catch blocks
    //Inside of my catch and try blocks, I will just simply query my database for the user by using the userId, and later I'd like to redirect myself to the app if I have the user.
    //At the same time --> there's a logic of timing that happens and --> by the time when my checkUserStatus operation finishes --> i'd like to reset the timing and that's it.
    //By the way my useEffect will only start working only if my userId and also the nextjs routing is available
    useEffect(() => {
        let timeoutId: NodeJS.Timeout

        async function checkUserStatus() {
            if (isRedirecting.current) return

            try {
                const user = await getUser(userId)
                
                if (user !== null) {
                    isRedirecting.current = true
                    router.replace("/app")
                    return // Останавливаем цикл
                }
            } catch (error) {
                console.error("Error while checking the user:", error)
            }

            // Запускаем следующую проверку только после завершения текущей
            timeoutId = setTimeout(checkUserStatus, 1000) // 1 сек — более разумный интервал
        }

        checkUserStatus()

        return () => {
            if (timeoutId) clearTimeout(timeoutId)
        }
    }, [userId, router])

    return (
        <div className="flex flex-col items-center gap-4">
            <Loader2Icon className="animate-spin size-24 text-primary" />
            <p className="text-muted-foreground animate-pulse">Setting up your profile...</p>
        </div>
    )
}