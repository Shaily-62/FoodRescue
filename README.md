# FoodRescue

FoodRescue is a web application for helping reduce food waste by connecting food providers, NGOs, volunteers, and administrators.

## Project Structure

- `frontend/` - React application built with Vite
- `backend/` - Reserved for the backend service

## Prerequisites

- Node.js 18 or newer
- npm
- Git

## Run the Frontend

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd foodRescue
   ```

2. Install frontend dependencies:

   ```bash
   cd frontend
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open the local URL shown in the terminal, usually `http://localhost:5173`.

## Available Frontend Commands

Run these commands from the `frontend/` directory:

```bash
npm run dev       # Start the development server
npm run build     # Create a production build
npm run preview   # Preview the production build
npm run lint      # Check the code with ESLint
```

## Contributing

1. Create a fork of the repository.
2. Create a branch for your change:

   ```bash
   git checkout -b feature/your-feature-name
   ```

3. Install dependencies and run the frontend locally.
4. Make focused changes that match the existing project structure and style.
5. Run the checks before committing:

   ```bash
   npm run lint
   npm run build
   ```

6. Commit your changes with a clear message:

   ```bash
   git add .
   git commit -m "Describe your change"
   ```

7. Push your branch and open a pull request.

### Pull Request Guidelines

- Explain what changed and why.
- Include screenshots for user interface changes.
- Keep pull requests small and focused when possible.
- Mention any known limitations or follow-up work.
- Do not commit secrets, API keys, or local environment files.

## Development Notes

The backend is not set up yet. Backend contribution instructions will be added when its framework, database, and local development commands are available.
