FormBot is a full-stack form builder that collects responses through a chatbot. It uses React, Express, MongoDB, Redux, and Better Auth.
<br>

## Authentication setup

1. Copy `backend/.env.example` to the git-ignored `backend/.env.local`. Set `MONGO_URI` and generate `BETTER_AUTH_SECRET` with `openssl rand -base64 32`.
2. In Google Cloud, create a **Web application** OAuth client. Set its authorized redirect URI to `http://localhost:5173/api/auth/callback/google` and put the client ID and secret in `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `backend/.env.local`.
3. If you are upgrading a database from before Better Auth, stop the old backend and run `npm --prefix backend run auth:migrate` before starting the new backend. This normalizes legacy email addresses and preserves workspace ownership.
4. Run `npm --prefix backend run dev` and `npm --prefix frontend run dev` in separate terminals. Open `http://localhost:5173`.

In production, set these variables on the backend. Use the public frontend origin for `BETTER_AUTH_URL` and register that origin plus `/api/auth/callback/google` with Google. The frontend's `/api` rewrite sends API and auth requests to the backend. Set `MONGO_USE_TRANSACTIONS=true` for a MongoDB replica set or sharded cluster.

Use **Sign in with Google** for both new and returning users. To access a legacy workspace, sign in with the verified Gmail or Google Workspace address that matches the existing FormBot account. [Google email ownership verification](https://developers.google.com/identity/sign-in/web/backend-auth)

## Form Bot AI

The backend requires Node.js 22 or later for the Google Gen AI SDK.

Set `GEMINI_API_KEY` in `backend/.env.local` using a key from [Google AI Studio](https://aistudio.google.com/apikey), then restart the backend. `GEMINI_MODEL` defaults to `gemini-3.5-flash-lite`. Set both on the backend when deploying.

Open a folder and select **Create with Form Bot AI**. Describe the form you want, for example “Create a Full Stack Developer job application form.” Form Bot AI fills the editor with an editable draft. You can drag blocks into the form, rearrange them, or ask Form Bot AI for a revision and review it before applying. **Save** creates the form in the current folder, and **Update** saves changes to an existing form.

⭕ Main Features:

👉🏻Admin can update and delete the bot which he create.
<br>
👉🏻This bot allows users to create and interact with a chatbot that supports both images and videos.
<br>
👉🏻When a user submits a form through the chatbot, the responses are displayed in a response dashboard, where the admin can see all responses.
<be>
https://form-bot.skdivedi.me

![Screenshot_11-10-2024_17365_localhost](https://github.com/user-attachments/assets/957999f5-d061-414c-b6b4-e0525a1f4d46)


![Screenshot_11-10-2024_173739_localhost](https://github.com/user-attachments/assets/f35f09f0-c058-4fd7-842b-9a85149c1fd8)

![Screenshot_11-10-2024_173832_localhost](https://github.com/user-attachments/assets/3eb0da31-b673-4429-921c-76f4fe3b82cd)

![image](https://github.com/user-attachments/assets/7c35e841-61cf-43aa-ade5-2f7773deea72)

![image](https://github.com/user-attachments/assets/5c4788f0-9382-4100-bf35-e0512aa1296e)


![image](https://github.com/user-attachments/assets/632216e3-5f05-451f-a1a1-bbb867791d56)


![image](https://github.com/user-attachments/assets/b1a0bb72-07f2-4639-bbc0-a4730d88d42e)


![image](https://github.com/user-attachments/assets/5a3844b4-9683-464e-bfc0-4198ff1931d9)
