// Shared by the app and the publication scripts. Covers and the historical
// illustrations used by the introduction remain catalogue assets.
const privateBucket = 'course-release-media'

function protectedMedia(file) {
  return /^public\/local-course-assets\/(?:solfeo\/|solfeo-clase-|course-quiz\/|module-\w+-exam-|codex-|audio-replacements\/|son-influence\/)/.test(file)
}

module.exports = { privateBucket, protectedMedia }
