import { createBrowserRouter } from "react-router-dom";
import Signup from "../Pages/Signup";
import Login from "../Pages/Login";

import Products from "../Pages/Product";
import Cart from "../Pages/Cart";

const AppRouter = createBrowserRouter([


    {
    path: "/",
    Component: Signup,
  },
  {
    path: "/login",
    Component: Login,
  },
  
  {
    path: "/product",
    Component: Products,
  },
  {
    path: "/cart",
    Component: Cart,
  }

])
export default AppRouter;