# Agent Instructions for odin-inventory

## Build and Development Commands

```bash
# Development server with hot reload
npm run dev

# Seed database with tables and mock data
node db/seed.js

# Run with custom database connection string
node db/seed.js "postgresql://user:password@localhost/dbname"

# Install dependencies
pnpm install  # or npm install
```

**Note:** This project does not have a test framework or linting tools configured. When adding tests, set up Jest or similar. For linting, add ESLint.

## Technology Stack

- **Runtime:** Node.js (CommonJS - no ES modules)
- **Framework:** Express 5.x
- **Database:** PostgreSQL with `pg` library (connection pooling)
- **Templating:** EJS
- **Validation:** express-validator
- **Environment:** dotenv
- **Dev:** nodemon
- **Package Manager:** pnpm (compatible with npm)

## Code Style Guidelines

### Imports and Exports

- Use CommonJS `require()` and `module.exports`, not ES modules
- Destructure imports where appropriate:
  ```javascript
  const { getAllGames, getGameById } = require('./db/queries')
  ```

### File Naming

- Controllers: camelCase with `Ctrl` suffix (e.g., `renderHomeCtrl`)
- Routes: descriptive names (e.g., `getGameById`, `addGame`)
- Database files: `index.js` for connections, `queries.js` for query functions

### Database Patterns

- Use pg Pool from `db/index.js` for all database operations
- Always use parameterized queries to prevent SQL injection:
  ```javascript
  await db.query('SELECT * FROM games WHERE id = $1', [id])
  ```
- Use transactions with proper rollback for multi-step operations:
  ```javascript
  client = await db.connect()
  await client.query('BEGIN')
  // ... queries ...
  await client.query('COMMIT')
  ```
- Always release client in `finally` block
- Throw errors in catch blocks to let calling code handle them

### Async/Await

- Use async/await for all async operations
- Wrap in try-catch with `throw err` in catch blocks
- Controller functions should be async when using database

### Express Routes

- Use `express.urlencoded()` middleware for form parsing
- Use `express.static()` for static files in `public/` directory
- Set EJS view engine with `app.set('view engine', 'ejs')`
- Set views directory: `app.set('views', path.join(__dirname, 'views'))`

### EJS Templates

- Use `<%- include('filename') %>` for partials
- Pass data as objects: `{ games }` or `{ ...game }` for spreading
- Static files served from root: `/style.css`, `/logo.png`

### Error Handling

- Use try-catch in all async functions
- Re-throw errors: `throw err` (don't log and swallow)
- For database transactions, rollback on error and release client
- Validate user input with express-validator middleware

### Variable Naming

- camelCase for all variables and functions
- Descriptive names: `gameId`, `developerIds`, `genreIds`
- Use plural for arrays: `developerIds`, `genreIds`, `games`
- Abbreviations sparingly, keep consistent

### SQL Style

- Use lowercase for SQL keywords in queries
- Uppercase for SQL keywords only if consistent (current code uses lowercase)
- Format queries consistently with proper indentation
- Use table aliases for joins: `games g`, `genres gg`

### Environment Variables

- Use `.env` file for configuration (never commit this)
- Access via `process.env.VARIABLE_NAME`
- Required: `DATABASE_URL`
- Optional: `PORT` (defaults to 3000)

### Controller Functions

- Name controllers with descriptive action: `renderHomeCtrl`, `renderGameCtrl`
- Controllers should handle business logic and rendering
- Keep controllers focused on request/response handling

### Database Query Functions

- Place in `db/queries.js`
- Export using named exports in module.exports object
- Each query function should be async with try-catch
- Return specific data (rows, rows[0], etc.) not full query result
