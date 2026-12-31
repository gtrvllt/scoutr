# Destination pilot

On Node 22.18+ run `npm run build`, then `node scripts/preview-destinations.mjs`.
Open http://127.0.0.1:4197/country/us-hi or http://127.0.0.1:4197/country/re.
The read-only API on 127.0.0.1:4198 serves two demonstration clues. It replaces
Supabase for this process only. Login, writes and uploads are unavailable.
The fixture marks the catalogue as covered for display. Other country photos
and flags may still load from their usual external sources.

The route, location metadata and quiz use the destination ID. The catalogue
uses `code` for this ID and `parentCode` for the optional country. Metas read
`destination_id` first and fall back to `country_code`. New island records
store FR/RE or US/US-HI respectively. Existing RE codes remain readable.
A country-only clue is never automatically reassigned to an island.

The SQL in docs/migrations/009-destinations.sql is for a disposable database
first. Its curated seed matches app/data/countries.ts; existing meta country codes
outside that catalogue are preserved using the countries table. The transaction
refuses to complete if a non-null legacy country code remains unassigned.
Review old FR/US locations that fall on the islands before publishing.
Check existing database constraints, policies and triggers in staging.
No production migration is part of this preview.

Regenerate the geography with the following commands in order.

    node scripts/build-home-globe.mjs
    node scripts/build-meta-location-maps.mjs
    node scripts/build-country-outlines.mjs --france path/to/ne_50m_admin_0_countries.geojson
    node scripts/build-country-neighbors.mjs
    node scripts/test-meta-location.mjs
    node scripts/test-quiz-distractors.mjs
