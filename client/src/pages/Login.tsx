import { useState, type SyntheticEvent } from "react"
import { Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useNavigate } from "react-router-dom"
import useAuthStore from "@/store/AuthStore"
import api, { sanctum } from "@/api/api"
import { toast } from "react-toastify"

export default function Login() {
    const [showPassword, setShowPassword] = useState(false)
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const navigate = useNavigate()
    const [loading,setLoading] = useState(false)
    const login = useAuthStore((state) => state.login)

    const handleSubmit = async(e: SyntheticEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            await sanctum.get('/sanctum/csrf-cookie')
            const data = {email,password}
            const res = await api.post('/login',data)
            if(res.status === 200){
                login(res.data.user)
                setEmail("")
                setPassword("")
                navigate('/',{replace:true})
            }
        } catch (error:any) {
            const errors = error.response?.data?.errors
                if (errors) {
                    Object.values(errors).flat().forEach((msg: any) => {
                        toast.error(String(msg))
                    })
                } else if (error.response?.data?.message) {
                    toast.error(error.response.data.message)
                } else {
                    toast.error("Something went wrong")
            }
        }finally{
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
        <Card className="w-full max-w-md">
            <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
            <CardDescription>
                Enter your email and password to sign in to your account
            </CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                </div>

                <div className="space-y-2">
                <div className="relative">
                    <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    />
                    <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword((prev) => !prev)}
                    >
                    {showPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                    </Button>
                </div>
                </div>
            </CardContent>

            <CardFooter className="flex flex-col space-y-4">
                <Button type="submit" className="w-full">
                {loading ? "Loading ..." : "Login"}
                </Button>
                <p className="text-center text-sm text-muted-foreground">
                Don&apos;t have an account?{" "}
                <a href="/register" className="font-medium text-primary underline-offset-4 hover:underline">
                    Register
                </a>
                </p>
            </CardFooter>
            </form>
        </Card>
        </div>
    )
}