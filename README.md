# Port-A Getaway golf cart checkout

Deploy using a Git repository imported into Netlify, or the Netlify CLI. Static drag-and-drop alone is not sufficient for this project because the backend function needs dependencies and bundling.

1. Unzip this archive and upload its contents to a new GitHub repository (private recommended).
2. In Netlify choose Add new project > Import an existing project, select the repository. The included netlify.toml sets build and publish settings.
3. In Project configuration > Environment variables add MANAGE_PASSWORD with a long unique password. Make it available to Functions. Redeploy after changing it.
4. Open the deployed HTTPS URL. Submit a test checkout, open the URL on a second device, verify the record, then use Manage to delete it.

CLI alternative: from the extracted project directory, install Node.js 22, run npm install, then npx netlify-cli login, npx netlify-cli init (or link an existing site), npx netlify-cli env:set MANAGE_PASSWORD 'your-long-unique-password', and npx netlify-cli deploy --build --prod. Follow prompts to select/create the site.

Netlify Blobs creates the store on first use; no external database credentials are needed. Each checkout is a separate record, avoiding overwrites between simultaneous submissions. History refreshes every 10 seconds while visible. Timestamps are Central time. Multiple checkouts of the same cart are allowed; this is a log, not an availability lock or return system.

Privacy: names and phone numbers are readable by anyone who can access the site/API. The management password protects deletion only. Noindex is not access control. Share only with intended participants, consider Netlify site-wide access protection if available, and delete records after the event. No custom rate limiting is included. Netlify usage limits and charges may apply.

Existing browser-local entries from the earlier version are not migrated. The live Netlify deployment must be tested after setup.
