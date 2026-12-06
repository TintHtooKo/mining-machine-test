import api from "@/api/api"
import { Button } from "@/components/ui/button"
import useAuthStore from "@/store/AuthStore"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
export default function Nav() {
    const user = useAuthStore((state) => state.user)
    const logout = useAuthStore((state) => state.logout)
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
    const navigate = useNavigate()

    const handleLogout = async ()=>{
        const res = await api.post('/logout')
        if(res.status === 200){
            logout()
            navigate('/login')
            toast.success("Logged out successfully")
        }
    }
    return (
        <div className="flex justify-between items-center p-4 bg-gray-100 dark:bg-gray-800">
            <div>Hello {isAuthenticated ? user.name : "Guest"}</div>
            {isAuthenticated && <Button onClick={handleLogout}>Logout</Button>}
        </div>
    )
}
