# JokeBox

A simple web app that fetches jokes from multiple joke APIs and displays them with a clean UI.

## Overview

JokeBox fetches jokes from four different joke APIs:
- **JokeAPI** - Variety of joke categories
- **Chuck Norris API** - Chuck Norris themed jokes
- **icanhazdadjoke** - Dad jokes
- **Official Joke API** - General setup/punchline jokes

It displays single-line jokes and two-part (setup + delivery) jokes, with features to copy, read aloud, and share jokes.

## Running Locally

Since this is a simple static site with client-side code only, you can run it directly by opening `index.html` in a browser:

```bash
# Option 1: Open directly (if your browser supports local file fetch)
open index.html

# Option 2: Using a simple HTTP server
npx serve .
# or
python -m http.server 8000
# or
php -S localhost:8000
```

Then visit `http://localhost:8000`

## Usage

- **Next Joke** - Fetch a new random joke
- **Copy** - Copy joke text to clipboard
- **Read Aloud** - Use text-to-speech to read the joke
- **Share** - Share to Twitter
- **Theme Toggle** - Switch between light and dark mode
- **Keyboard Shortcut** - Press `Space` or `ArrowRight` to get next joke
- **History** - View and restore up to 5 recent jokes

## Project Structure

```
.
├── index.html    # Main HTML structure
├── app.js       # Application logic (fetch jokes, display, actions)
├── style.css    # Styling with CSS custom properties
└── README.md    # This file
```

## Technologies

- Plain JavaScript (no frameworks)
- CSS custom properties for theming
- Fetch API for HTTP requests
- Web Speech API for text-to-speech
- Web Typography via Google Fonts (Plus Jakarta Sans)