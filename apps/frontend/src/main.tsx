import "./observe";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import {
  ObserveErrorBoundary,
  observeRootErrorHandlers,
  withObserveRouter,
} from "@nestjs/observe-browser/react";
import { AppLayout } from "./components/AppLayout";
import { OverviewPage } from "./pages/OverviewPage";
import { ProductsPage } from "./pages/ProductsPage";
import { PlaygroundPage } from "./pages/PlaygroundPage";
import { ArchitecturePage } from "./pages/ArchitecturePage";
import "./styles.css";

const routes = [
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <OverviewPage /> },
      { path: "products", element: <ProductsPage /> },
      { path: "playground", element: <PlaygroundPage /> },
      { path: "architecture", element: <ArchitecturePage /> },
    ],
  },
];

const router = withObserveRouter(createBrowserRouter(routes));

createRoot(document.getElementById("root")!, observeRootErrorHandlers()).render(
  <ObserveErrorBoundary fallback={<div className="fatal-error"><strong>Something went wrong.</strong><p>The error was reported to NestJS Observe when configured.</p><button onClick={() => window.location.reload()}>Reload app</button></div>}>
    <RouterProvider router={router} />
  </ObserveErrorBoundary>,
);
