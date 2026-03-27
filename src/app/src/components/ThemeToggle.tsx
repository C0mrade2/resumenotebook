"use client"

import * as React from "react"
import { Moon, Sun, Monitor } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect } from "react"
import { useState } from "react"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const themes = [{
  name: 'Light',
  Icon: Sun, 
  value: "light",
}, {
  name: "Dark",
  Icon: Moon,
  value: "dark"
}, {
  name: "System",
  Icon: Monitor,
  value: "system"
} 

]


export function ThemeToggle() {
  const [isMounted, setIsMounted] = useState(false)
  const { setTheme, theme, resolvedTheme } = useTheme()

  useEffect(() =>{ 
    setIsMounted(true)
  }, [])

  if(!isMounted) {
    return null //Prevents hydration mistmatch
  }


  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          {resolvedTheme==="dark" ? <Moon /> : <Sun/>}
          <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {themes.map(({name, Icon, value}) => (
          <DropdownMenuItem key ={value} onClick={() => setTheme(value)} className={cn("cursor-pointer", theme === value && "bg-accent text-accent-foreground")}> 
          <Icon className = "size-4"/>
          {name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu> 
  )
}
