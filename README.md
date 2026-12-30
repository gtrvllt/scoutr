# Scoutr

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.


## Release versioning

Scoutr uses [Semantic Versioning](https://semver.org/), starting at `1.0.0`.
The application version lives in `package.json`; keep `package-lock.json` and the
public newsletter entry in sync for every release.

- **PATCH** (`1.0.1`): fixes and small polish, without breaking compatibility.
- **MINOR** (`1.1.0`): new backward-compatible features.
- **MAJOR** (`2.0.0`): incompatible changes.

For a release, choose the next version, run `npm version <version> --no-git-tag-version`,
update `app/pages/newsletter/index.vue` with a short feature-based entry, then run
`npm run build`. Commit the reviewed release changes, push them to `main`, and
create an annotated Git tag `v<version>` pointing to that commit. Push the tag and
verify the production deployment before publishing the GitHub release. Never move
an already published version tag; use a new version for follow-up fixes.
