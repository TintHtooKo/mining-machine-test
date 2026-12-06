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
import { toast } from "react-toastify"
import api, { sanctum } from "@/api/api"
import { useNavigate } from "react-router-dom"

export default function Register() {
    const [showPassword, setShowPassword] = useState(false)
    const [name,setName] = useState("")
    const [email,setEmail] = useState("")
    const [password,setPassword] = useState("")
    const [confirmPassword,setConfirmPassword] = useState("")
    const [loading,setLoading] = useState(false)
    const navigate = useNavigate()

    const handleSubmit = async (e: SyntheticEvent ) => {
        e.preventDefault()
        setLoading(true)
        if(!name || !email || !password || !confirmPassword){
            toast.error("Please fill all fields")
            setLoading(false)
            return
        }
        if(password !== confirmPassword){
            toast.error("Passwords do not match")
            setLoading(false)
            return
        }
        try {
            await sanctum.get('/sanctum/csrf-cookie')
            const data = {name,email,password,password_confirmation:confirmPassword}
            const res = await api.post('/register',data)
            if(res.status === 201){
                toast.success("Account created successfully")
                setName("")
                setEmail("")
                setPassword("")
                setConfirmPassword("")
                navigate('/login')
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
                <CardTitle className="text-2xl font-bold">Create an account</CardTitle>
                <CardDescription>
                    Enter your details below to create your account
                </CardDescription>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                        id="name"
                        type="text"
                        placeholder="John Doe"
                        value={name}
                        onChange={e=> setName(e.target.value)}
                    />
                    </div>

                    <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="email"
                        placeholder="name@example.com"
                        value={email}
                        onChange={e=> setEmail(e.target.value)}
                    />
                    </div>

                    <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                        <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={e=> setPassword(e.target.value)}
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

                    <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <Input
                        id="confirmPassword"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={e=> setConfirmPassword(e.target.value)}
                    />
                    </div>
                </CardContent>

                <CardFooter className="flex flex-col space-y-4">
                    <Button type="submit" className="w-full cursor-pointer disabled:cursor-not-allowed" disabled={loading}>
                        {loading ? "Loading ..." : "Register"}
                    </Button>
                    <p className="text-center text-sm text-muted-foreground">
                    Already have an account?{" "}
                    <a href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
                        Login
                    </a>
                    </p>
                </CardFooter>
                </form>
            </Card>
        </div>
    )
}