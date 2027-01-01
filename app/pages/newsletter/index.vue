<template>
  <div class="mx-auto max-w-3xl px-5 py-8 sm:py-12 leading-relaxed wrap-anywhere">
    <h1 class="text-3xl font-bold mb-4 text-gray-900">Newsletter</h1>
    <p class="mb-8">New features and fixes in Scoutr.</p>
    <div class="border-l border-black pl-5 flex flex-col gap-7 bg-white">
      <section v-for="release in releases" :key="release.version ?? release.date">
        <h2 class="text-2xl font-bold mb-3"><template v-if="release.version">v{{ release.version }} · </template>{{ release.date }}</h2>
        <div class="space-y-3">
          <div v-for="group in release.groups" :key="group.title">
            <h3 class="font-semibold text-gray-900">{{ group.title }}</h3>
            <ul class="list-disc pl-5 mt-1 text-gray-700">
              <li v-for="detail in group.details" :key="detail">{{ detail }}</li>
            </ul>
          </div>
        </div>
        <p v-if="release.note" class="mt-4 text-gray-700">
          <em>{{ release.note }}</em>
        </p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
// Newsletter: group changes by user-facing feature. Keep each detail short,
// concrete and nontechnical; avoid separate bullets for individual controls.
type Release = {
  date: string
  version?: string
  groups: { title: string; details: string[] }[]
  note?: string
}

const releases: Release[] = [
  {
    date: '1 January 2027',
    version: '1.5.2',
    groups: [
      {
        title: 'Improved mobile navigation',
        details: ['Scroll through the full country list on mobile, even while searching.'],
      },
    ],
  },
  {
    date: '31 December 2026',
    version: '1.5.1',
    groups: [
      {
        title: 'Touch controls',
        details: ['Drag the globe with one finger, pinch to zoom and tap a destination to explore it.'],
      },
    ],
  },
  {
    date: '31 December 2026',
    version: '1.5.0',
    groups: [
      {
        title: 'Added island and overseas destinations',
        details: [
          'Explore 17 additional destinations, including Christmas Island, Isle of Man, Curaçao, Guam, the Faroe Islands and Martinique.',
          'Discover dedicated country pages with local photos and create metas for each destination.',
          'Existing metas are now accessible from their own destination pages.',
        ],
      },
    ],
  },
  {
    date: '31 December 2026',
    version: '1.4.0',
    groups: [
      {
        title: 'Added Atlantic island destinations',
        details: [
          'Explore the Canary Islands, Madeira and the Azores independently on the globe.',
          'Create and practise metas for each archipelago.',
        ],
      },
    ],
  },
  {
    date: '31 December 2026',
    version: '1.3.0',
    groups: [
      {
        title: 'Updated world map',
        details: [
          'Explore the new globe with improved zoom and selection of smaller islands.',
          'Customize your map color in your account settings.',
        ],
      },
      {
        title: 'Added destinations',
        details: ['Explore Hawaii and La Réunion separately in All metas and Scout.'],
      },
    ],
  },
  {
    date: '31 December 2026',
    version: '1.2.0',
    groups: [
      {
        title: 'Country coverage and navigation',
        details: [
          'Explore Cyprus in the country list, location editor and quiz. Scoutr now lists 97 countries.',
          'Vietnam now appears as covered on the world map alongside Costa Rica and Cyprus.',
          'Tag names now appear in black on white when you hover over the side navigation.',
        ],
      },
    ],
  },
  {
    date: '31 December 2026',
    version: '1.1.4',
    groups: [
      {
        title: 'Updated UI and wording of quizz',
        details: [
          'The meta tag is now displayed next to the question title.',
          'Reset zoom sits next to the fullscreen button.',
        ],
      },
    ],
  },
  {
    date: '31 December 2026',
    version: '1.1.3',
    groups: [
      {
        title: 'Improved Scout quizzes',
        details: [
          'Answer choices now include neighboring and geographically close countries.',
          'A simpler results screen focuses on your score and answers.',
        ],
      },
    ],
  },
  {
    date: '31 December 2026',
    version: '1.1.2',
    groups: [
      {
        title: 'Navigation',
        details: [
          'Open photo credits from the info icon in each country header.',
          'The Donate link is temporarily hidden from the menu.',
        ],
      },
    ],
  },
  {
    date: '31 December 2026',
    version: '1.1.1',
    groups: [
      {
        title: 'Feedback',
        details: ['The “Give your feedback” button now appears only when you’re signed in.'],
      },
    ],
  },
  {
    date: '31 December 2026',
    version: '1.1.0',
    groups: [
      {
        title: 'Added GitHub sign-in',
        details: [
          'Sign in with Google or GitHub.',
          'Keep your username and contributions when both providers use the same verified email address.',
        ],
      },
      {
        title: 'Security improvements',
        details: ['Improved protection for uploaded photos and updated application dependencies.'],
      },
    ],
  },
  {
    date: '30 December 2026',
    version: '1.0.1',
    groups: [
      {
        title: 'Updated meta location tools',
        details: [
          'Choose one location per meta: an area, a freehand drawing or a point with an optional radius.',
          'Switching tools clears the current annotation. Changes take effect when you save the meta.',
        ],
      },
    ],
  },
  {
    date: '30 December 2026',
    version: '1.0.0',
    groups: [
      {
        title: 'Added meta geolocation',
        details: [
          'Show where a clue can be found using points, areas or freehand drawings.',
          'Enable advanced map tools on mobile from Settings.',
          'See the clue location after answering in Scout.',
        ],
      },
      {
        title: 'Updated account space',
        details: [
          'A unique username is now required. You can change it at any time.',
          'Add a short bio and quickly access your own metas.',
          'See who created each community meta.',
        ],
      },
      {
        title: 'Added photo galleries',
        details: ['Add up to 10 photos to a meta.'],
      },
      {
        title: 'Simplified meta creation',
        details: [
          'Choose one required tag per meta.',
          'Find extra photos and location under Premium.',
          'Close the creation form by clicking outside or pressing Escape.',
        ],
      },
      {
        title: 'Feedback and reporting',
        details: [
          'Share your feedback on the site and suggest improvements.',
          'Report a meta directly or from Scout, with a reason.',
        ],
      },
    ],
  },
  {
    date: '28 December 2026',
    groups: [
      {
        title: 'Find metas more easily',
        details: [
          'Filter Scoutr Approved metas and search titles and descriptions.',
          'Jump to tag sections or explore matching metas across countries.',
        ],
      },
      {
        title: 'Improved Scout practice',
        details: [
          'Practice a single country and retry missed questions.',
          'Keep the photo in view and report outdated metas after answering.',
        ],
      },
      {
        title: 'Improved photo zoom',
        details: [
          'Zoom in on details in expanded metas and in Scout.',
          'Move around, fit the full photo and reset zoom during a quiz.',
        ],
      },
    ],
  },
  {
    date: '25 August 2026',
    groups: [
      {
        title: 'Meta creation and browsing',
        details: [
          'Create a meta from All metas and filter your own contributions.',
          'Fixed an issue when saving tags.',
        ],
      },
      {
        title: 'Improved photo and quiz controls',
        details: ['Zoom with the mouse wheel and answer or review feedback in fullscreen.'],
      },
    ],
  },
  {
    date: '23 July 2026',
    groups: [
      {
        title: 'Improved meta organization',
        details: [
          'Country metas are grouped by shared tags, with consistent capitalization and suggestions.',
          'Edit metas in the expanded view.',
          'Renamed “daily” to “Official tip”.',
        ],
      },
      {
        title: 'Country pages',
        details: ['Updated the way country header photos are hosted.'],
      },
    ],
  },
  {
    date: '22 June 2026',
    groups: [
      {
        title: 'Scout practice',
        details: [
          'Choose your own metas or community metas.',
          'Rate metas after answering.',
        ],
      },
    ],
  },
  {
    date: '18 June 2026',
    groups: [
      {
        title: 'Expanded country coverage',
        details: [
          'Added 16 countries, including India, Vietnam and Madagascar.',
          'Improved country search in the navigation drawer.',
        ],
      },
      {
        title: 'Fixes',
        details: ['Fixed map and data configuration issues.'],
      },
    ],
    note: 'The database was cleared ahead of beta testing.',
  },
  {
    date: '30 April 2026',
    groups: [
      {
        title: 'Scoutr redesign',
        details: ['Scoutr was rebuilt for a faster experience.'],
      },
      {
        title: 'Explore the world',
        details: [
          'Interactive world map, country details, flags and meta galleries.',
          'Search countries and continents, or filter All metas by tag.',
        ],
      },
      {
        title: 'Practice and contribute',
        details: [
          'Quiz settings, feedback and results; zoom and pan photos.',
          'Google sign-in, image uploads and tag suggestions.',
          'Confirmation before deleting a meta and action notifications.',
        ],
      },
      {
        title: 'New pages',
        details: ['About, Donate, Newsletter and Terms of use.'],
      },
    ],
  },
  {
    date: '7 October 2025',
    groups: [
      {
        title: 'Improved navigation and creation',
        details: [
          'Improved world map, meta creation and tag creation.',
          'The navigation drawer closes after selecting a country.',
        ],
      },
      {
        title: 'New pages',
        details: ['Added Newsletter, About, Donate and Terms of use.'],
      },
    ],
  },
  {
    date: '7 May 2025',
    groups: [
      {
        title: 'New features',
        details: [
          'Create metas with new or existing tags.',
          'Select a country on the world map.',
        ],
      },
    ],
  },
]
</script>
