import App, { GuestRoute, ProtectedRoute } from "@/App";
import { lazy, Suspense, type JSX } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

const PageLoader = ()=>(
    <div className=" w-full min-h-screen flex items-center justify-center">
        <div className="animate-spin inline-block w-5 h-5 border-[3px] border-current border-t-transparent text-white-600 rounded-full"></div>
    </div>
)

const withSuspense = (el:JSX.Element) => {
    return (
        <Suspense fallback={<PageLoader />}>{el}</Suspense>
    )
}

const Home = lazy(() => import("@/pages/Home"));
const Login = lazy(() => import("@/pages/Login"));
const Register = lazy(() => import("@/pages/Register"));

export default function Route() {
    const router = createBrowserRouter([
        {
            path: '/',
            element: <App/>,
            children:[
                {
                    element : <ProtectedRoute/>,
                    children:[
                        {path:'/', element: withSuspense(<Home/>)},
                        
                    ]
                },
                {
                    element: <GuestRoute/>,
                    children:[
                        {path:'/login', element: withSuspense(<Login/>)},
                        {path:'/register', element: withSuspense(<Register/>)}
                    ]
                }
            ]
        }
    ])
    return (
        <RouterProvider router={router} />
    )
}
