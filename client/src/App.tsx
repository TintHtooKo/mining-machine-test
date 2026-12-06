import { Navigate, Outlet } from "react-router-dom";
import useAuthStore from "./store/AuthStore";
import { useEffect, useRef } from "react";
import Nav from "./components/nav/Nav";

export const ProtectedRoute=()=>{
  const {isAuthenticated,isInitialized} = useAuthStore()
  if(!isInitialized){
    return <div className="w-full min-h-screen flex items-center justify-center">
      <div className="animate-spin inline-block w-5 h-5 border-[3px] border-current border-t-transparent rounded-full"></div>
    </div>
  }

   return isAuthenticated ?<Outlet/> : <Navigate to="/login" replace/>
}

export const GuestRoute=()=>{
  const { isAuthenticated, isInitialized } = useAuthStore()
  if (!isInitialized){
        return (
            <div className="w-full min-h-screen flex items-center justify-center">
                <div className="animate-spin inline-block w-5 h-5 border-[3px] border-current border-t-transparent rounded-full" />
            </div>
        )
    }
  return isAuthenticated ? <Navigate to="/" replace /> : <Outlet />
}

export default function App() {
  const fetchUser = useAuthStore(state=>state.fetchUser)
  const initialized = useRef(false)
  useEffect(()=>{
    if (initialized.current) {return}
    initialized.current = true
    fetchUser()
  },[fetchUser])
    return (
      <>
      <Nav/>
      <Outlet/>
      </>
    )
}
