<template>
  <div class="mx-auto max-w-3xl px-5 py-8 sm:py-12 leading-relaxed wrap-anywhere">
    <h1 class="text-3xl font-bold mb-4 text-gray-900">Newsletter</h1>
    <p class="mb-8">New features and fixes in Scoutr.</p>
    <!-- RÈGLE RÉDACTION : entrées courtes et factuelles uniquement. Une ligne = une fonctionnalité. Pas de phrases longues, pas de mise en contexte. -->
    <div class="border-l border-black pl-5 flex flex-col gap-4 bg-white">

      <!-- 30 December 2026 -->
      <div class="gap-3 mt-2">
        <h2 class="text-2xl font-bold">30 December 2026</h2>
        <ul class="list-disc pl-6 mt-2 text-gray-700">
          <li>Choose a unique username when you first sign in with Google.</li>
          <li>Use the pencil icon in your account to edit your username.</li>
          <li>See the author of community metas.</li>
          <li>Add a short bio of up to 160 characters.</li>
          <li>Select My metas in your account to see your contributions.</li>
          <li>Add up to 10 photos to a meta.</li>
          <li>Draw an area on the map to show where a clue appears.</li>
          <li>Mark a point and adjust its radius with the slider.</li>
          <li>Use Pencil to draw freehand lines on the map.</li>
          <li>Turn on Advanced map tools on mobile in Settings to use points, circles and Pencil.</li>
          <li>After answering in Scout, see the map if the meta has a location.</li>
        </ul>
      </div>

      <!-- 28 December 2026 -->
      <div class="gap-3 mt-2">
        <h2 class="text-2xl font-bold">28 December 2026</h2>
        <ul class="list-disc pl-6 mt-2 text-gray-700">
          <li>Filter by Scoutr Approved in All metas, on country pages and in Scout.</li>
          <li>Search meta titles and descriptions.</li>
          <li>Jump to a tag section on country pages and in All metas.</li>
          <li>Click a photo in the expanded view to zoom in at the cursor.</li>
          <li>Select a tag in the expanded view to see matching metas across countries.</li>
          <li>Practice a single country in Scout.</li>
          <li>Click or tap a quiz photo to zoom in on a detail.</li>
          <li>Drag the photo to explore it from edge to edge.</li>
          <li>Scroll to zoom out and fit the whole photo in the quiz frame.</li>
          <li>In fullscreen, zoom out to fit the photo’s height above the answers.</li>
          <li>Select Reset zoom to restore the original view.</li>
          <li>Retry missed questions at the end of a round.</li>
          <li>Keep the photo in view while reviewing answers.</li>
          <li>Report outdated metas after answering.</li>
        </ul>
      </div>

      <!-- 25 August 2026 -->
      <div class="gap-3 mt-2">
        <h2 class="text-2xl font-bold">25 August 2026</h2>
        <ul class="list-disc pl-6 mt-2 text-gray-700">
          <li>Add a meta from All Metas using the country picker.</li>
          <li>Filter All Metas by your own contributions.</li>
          <li>Zoom with the mouse wheel.</li>
          <li>Answer questions and review feedback in fullscreen.</li>
          <li>Fixed tag saving when creating a meta.</li>
        </ul>
      </div>

      <!-- 23 July 2026 -->
      <div class="gap-3 mt-2">
        <h2 class="text-2xl font-bold">23 July 2026</h2>
        <ul class="list-disc pl-6 mt-2 text-gray-700">
          <li>Country header photos hosted on Supabase Storage.</li>
          <li>Metas grouped by tag on country pages.</li>
          <li>Tags shared across countries.</li>
          <li>Edit metas in the expanded view.</li>
          <li>Tag suggestions from all countries.</li>
          <li>Consistent capitalization for tags.</li>
          <li>Renamed “daily” to “Official tip”.</li>
        </ul>
      </div>

      <!-- 22 June 2026 -->
      <div class="gap-3 mt-2">
        <h2 class="text-2xl font-bold">22 June 2026</h2>
        <ul class="list-disc pl-6 mt-2 text-gray-700">
          <li>Rate metas after answering.</li>
          <li>Choose your own metas or community metas.</li>
        </ul>
      </div>

      <!-- 18 June 2026 -->
      <div class="gap-3 mt-2">
        <h2 class="text-2xl font-bold">18 June 2026</h2>
        <ul class="list-disc pl-6 mt-2 text-gray-700">
          <li>Fixed Supabase and Mapbox configuration.</li>
          <li>Country search focuses when the drawer opens.</li>
          <li>Added 16 countries including India, Vietnam and Madagascar.</li>
        </ul>
        <p class="mt-4 text-gray-700">
          <em><strong>The database was cleared ahead of beta testing.</strong></em>
        </p>
      </div>

      <!-- 30 April 2026 -->
      <div class="gap-3 mt-2">
        <h2 class="text-2xl font-bold">30 April 2026</h2>
        <h3 class="text-xl font-semibold text-gray-800">Scoutr redesign</h3>
        <p class="mt-2 text-gray-700">
          Scoutr was rebuilt for a faster experience.
        </p>
        <h3 class="text-xl font-semibold text-gray-800 mt-3">New features</h3>
        <ul class="list-disc pl-6 mt-2 text-gray-700">
          <li>Interactive world map with country links.</li>
          <li>Country details, flags and meta galleries.</li>
          <li>All Metas with tag filters.</li>
          <li>Quiz settings, feedback and results.</li>
          <li>Zoom and pan photos.</li>
          <li>Google sign-in.</li>
          <li>Image uploads, drag and drop and tag suggestions.</li>
          <li>Confirmation before deleting a meta.</li>
          <li>Country and continent search.</li>
          <li>About, Donate, Newsletter and Terms of use pages.</li>
          <li>Action notifications.</li>
        </ul>
      </div>

      <!-- 7 October 2025 -->
      <div class="gap-3 mt-2">
        <h2 class="text-2xl font-bold">7 October 2025</h2>
        <h3 class="text-xl font-semibold text-gray-800">Improvements</h3>
        <ul class="list-disc pl-6 mt-2 text-gray-700">
          <li>Improved world map.</li>
          <li>Improved meta creation.</li>
          <li>Improved tag creation.</li>
          <li>The drawer closes after selecting a country.</li>
        </ul>
        <h3 class="text-xl font-semibold text-gray-800">Additions</h3>
        <ul class="list-disc pl-6 mt-2 text-gray-700">
          <li>Added Newsletter, About, Donate and Terms of use.</li>
          <li>Improved meta creation.</li>
          <li>Improved tag creation.</li>
        </ul>
      </div>

      <!-- 7 May 2025 -->
      <div class="gap-3 mt-2">
        <h2 class="text-2xl font-bold">7 May 2025</h2>
        <h3 class="text-xl font-semibold text-gray-800">New features</h3>
        <ul class="list-disc pl-6 mt-2 text-gray-700">
          <li>Create metas with new or existing tags.</li>
          <li>Select a country on the world map.</li>
        </ul>
      </div>

    </div>
  </div>
</template>
