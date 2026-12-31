# Put it online with Vercel

Do this after all three members' files are in the GitHub repository. Before that, the build will fail because files are missing.

1. Get a key at https://aistudio.google.com/apikey
2. Go to https://vercel.com and sign in with GitHub.
3. Choose **Add New > Project** and import the BriefReady repository. Leave the build settings as they are.
4. Under **Environment Variables**, add the name `GEMINI_API_KEY` and paste your key as the value.
5. Press **Deploy**.
6. Open `your-link/api/health`. It should show `"aiKeySet":true`.
7. Try the bakery sample. If the page says the AI could not finish, open the project's **Logs** in Vercel:
   - status 400 or 403: the key is wrong or not allowed
   - status 404: the model name has changed. Add an environment variable `GEMINI_MODEL` with a current Flash-Lite model
   - status 429: the free limit is used up for now
8. Open the link in a private window to make sure judges can see it without signing in.

After changing an environment variable, press **Redeploy**. Never put the key in GitHub, a chat or a screenshot.
