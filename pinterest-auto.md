# Pinterest Auto-Poster

Uploads `pinterest-pins/pin-copy.csv` pins to Pinterest automatically (via Pinterest API v5), skipping pins already posted.

## One-time setup
1. Go to https://developers.pinterest.com/ → **My apps** → create an app (or open your app).
2. Generate/authorize an access token with scopes:
   - `boards:read`
   - `pins:write`
   - (optional) `pins:read`
3. In the project folder, create `.env` (copy `.env.example`) and paste your token:
   ```
   PINTEREST_ACCESS_TOKEN=your_token_here
   ```
4. Run:
   ```powershell
   cd "C:\Users\omjbh\OneDrive\Documents\Default Project\myth-of-the-day"
   python pinterest_auto.py --list-boards
   ```
   This caches your board names/IDs in `pinterest-pins/pinterest-boards.json`. Make sure the board names match the CSV (`Greek Mythology`, `Norse Mythology`, `World Mythology`, `Myth of the Day`).

## Use it
```powershell
# Preview what will be posted (no token needed)
python pinterest_auto.py

# Upload all unposted pins
python pinterest_auto.py --publish

# Upload only 3 next pins
python pinterest_auto.py --publish --limit 3

# Specific story only
python pinterest_auto.py --publish --id odin-eye

# See what's already posted
python pinterest_auto.py --show-posted
```

Already-posted pins are recorded in `pinterest-pins/pinterest-posted.json` and skipped on the next run. Run the script again anytime after adding new stories/pins to the CSV.

## Add a new story pin
Add a row to `pinterest-pins/pin-copy.csv` with:
`id,board,title,description,link,image` and put the PNG in `pinterest-pins/`. Then run `--publish` again.

## Troubleshooting
- `Token invalid/expired`: regenerate the Pinterest access token.
- `board not found`: create that board on Pinterest or fix the exact board name in the CSV.
- `image missing`: check the `image` filename in the CSV equals the PNG file in `pinterest-pins/`.
- If Pinterest returns a permissions error, make sure your token has `pins:write` and `boards:read` scopes.
