# Container Application

The Host application built with React and Rsbuild. It handles user login and dynamically loads the appropriate Micro-Frontend based on the user's role.

## Features
-   **Dynamic Module Federation**: Uses `@module-federation/enhanced/runtime` to load remotes at runtime.
-   **Authentication**: Manages JWT tokens.
-   **Routing**: Protected routes for dashboards.

## Setup
1.  Install dependencies:
    ```bash
    npm install
    ```
2.  Start the app:
    ```bash
    npm run dev
    ```
    Runs on port `3000`.
