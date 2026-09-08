import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

// Redux
import { Provider } from "react-redux";
import Appstore from "./store/Appstore.jsx";

import { RouterProvider } from "react-router-dom";



// Router
import AppRouter from "./router/Approuter.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={Appstore}>
      <RouterProvider router={AppRouter} />
    </Provider>
  </StrictMode>
);