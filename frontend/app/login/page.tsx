import { LoginForm } from "@/components/login-form"
import { ModeToggle } from "@/components/ui/mode-toggle"

export default function LoginPage() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
            <div className="absolute top-4 right-4">
                <ModeToggle />
            </div>
            <div className="flex w-full items-center justify-center">
                <LoginForm />
            </div>
        </div>
    )
}
