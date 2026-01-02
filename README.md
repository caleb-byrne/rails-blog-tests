# Playwright Testing Framework for Rails Blog App

A comprehensive TypeScript/Playwright testing framework with Page Object Model (POM) architecture, supporting parallel execution, CI/CD integration, and enhanced debugging capabilities.

## Testing Strategy

- **UI Tests**: Focus on happy path user flows only, testing all frontend customer-facing components within user journeys
- **API Tests**: Handle all negative test cases, edge cases, validation errors, and security scenarios

## Prerequisites

- Node.js 18 or higher
- npm or yarn
- Rails application running (default: http://localhost:3000)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Install Playwright browsers:
```bash
npx playwright install
```

3. Copy environment variables:
```bash
cp .env.example .env
```

4. Update `.env` with your Rails application URL if different from default.

## Project Structure

```
tests/
├── fixtures/          # Test data generators
├── helpers/           # Utility functions (API, test, wait helpers)
├── pages/             # Page Object Models
│   ├── auth/         # Authentication pages
│   ├── users/        # User management pages
│   └── shared/       # Shared components
├── specs/
│   ├── ui/           # UI tests (happy paths)
│   └── api/          # API tests (negative/edge cases)
└── support/          # Test setup and hooks
```

## Running Tests

### Run All Tests
```bash
npm test
```

### Run UI Tests Only (Happy Paths)
```bash
npm run test:ui
```

### Run API Tests Only (Negative/Edge Cases)
```bash
npm run test:api
```

### Debug UI Tests
```bash
npm run test:ui:debug
```

### Run UI Tests in Headed Mode
```bash
npm run test:ui:headed
```

## Test Organization

### UI Tests (`tests/specs/ui/`)

UI tests focus on complete happy path user flows:

- **login-flow.spec.ts**: Complete login flow with component verification
- **logout-flow.spec.ts**: Complete logout flow with session termination
- **signup-flow.spec.ts**: Complete signup flow with auto-login
- **user-management-flow.spec.ts**: Complete CRUD flow with all UI components

### API Tests (`tests/specs/api/`)

API tests handle all negative and edge cases:

- **login-api.spec.ts**: Invalid credentials, XSS, SQL injection attempts
- **session-api.spec.ts**: Session validation and security
- **users-api.spec.ts**: Unauthorized access, invalid IDs
- **users-validation.spec.ts**: All validation rules, boundary conditions

## Page Object Model

The framework uses Page Object Model architecture for maintainability:

- **BasePage**: Common page methods and utilities
- **LoginPage**: Login form interactions
- **SignupPage**: User registration form
- **UsersIndexPage**: Users list page
- **UserShowPage**: User profile page
- **UserEditPage**: User edit form
- **NavigationComponent**: Shared navigation bar

All page objects use `data-testid` attributes from Rails views for reliable selectors.

## Test Data

Test data is generated using fixtures in `tests/fixtures/users.ts`:

- **Valid data**: For UI happy path tests
- **Invalid data**: For API negative tests
- **Edge cases**: Boundary values, special characters

## Configuration

### Playwright Config (`playwright.config.ts`)

- Parallel workers: 4 (configurable)
- Retries: 2 in CI, 0 locally
- Reporters: HTML, list, JSON
- Separate projects for UI and API tests
- Video/screenshot on failure (UI tests only)

### TypeScript Config (`tsconfig.json`)

- Strict mode enabled
- Path aliases configured:
  - `@tests/*` → `tests/*`
  - `@pages/*` → `tests/pages/*`
  - `@helpers/*` → `tests/helpers/*`
  - `@fixtures/*` → `tests/fixtures/*`
  - `@support/*` → `tests/support/*`

## CI/CD Integration

GitHub Actions workflow (`.github/workflows/test.yml`) includes:

- Separate jobs for UI and API tests
- Matrix strategy for multiple browsers (UI tests only)
- Parallel test execution
- Artifact collection (videos, screenshots, reports)
- Environment variable configuration

## Debugging

### Playwright Inspector
```bash
npm run test:ui:debug
```

### Trace Viewer
Traces are automatically generated on first retry. View with:
```bash
npx playwright show-trace trace.zip
```

### Screenshots and Videos
- Screenshots: `test-results/screenshots/`
- Videos: `test-results/videos/` (on failure)
- HTML Report: `test-results/html-report/`

## Best Practices

1. **UI Tests**: Focus on happy paths and component verification
2. **API Tests**: Handle all negative cases and edge cases
3. **Page Objects**: Encapsulate page-specific logic
4. **Test Data**: Use fixtures for consistent test data
5. **Selectors**: Always use `data-testid` attributes when available
6. **Cleanup**: Always clean up test data after tests

## Troubleshooting

### Tests fail with connection errors
- Ensure Rails app is running on the configured BASE_URL
- Check firewall/network settings

### Tests are slow
- Increase parallel workers in `playwright.config.ts`
- Run API tests separately (they're faster)

### Selectors not found
- Verify `data-testid` attributes exist in Rails views
- Check if page has fully loaded before interacting

### CI/CD failures
- Check artifact uploads for screenshots/videos
- Verify environment variables are set correctly
- Review test logs in GitHub Actions

## Contributing

1. Follow the existing Page Object Model structure
2. Add tests to appropriate directories (UI vs API)
3. Use fixtures for test data
4. Update documentation as needed

## License

ISC

