// Example tag for the public guides; the dashboard shows the same tag with the site's own ID.
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
export const EXAMPLE_SCRIPT = `<script async src="${API_URL}/tf.js" data-tracking-id="TF-1A2B3C4D"></script>`;
