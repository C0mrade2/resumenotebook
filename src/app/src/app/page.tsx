import { SignInButton, UserButton } from "@clerk/nextjs"
import {ThemeToggle} from '@/components/ThemeToggle'

export default function Page() {
  return <>
  <SignInButton />
  <UserButton />
  <ThemeToggle />
  </>
} 