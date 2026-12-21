# Snippet Manager

A small static web app for keeping code snippets. It is separate from the chess game and needs no build step.

## Features

* Syntax highlighting with Prism.js, for 16 languages plus plain text.
* Add, edit and delete snippets in a dialog.
* Search across title, description, code, tags and language. Every word typed must match.
* Tag filtering from the sidebar or by clicking a tag on a card. Selecting several tags shows only snippets that have all of them.
* A copy-to-clipboard button on every snippet, with "Copied!" feedback.
* Snippets are saved in the browser's `localStorage`. Four sample snippets appear on first run.

## Running it

Open `index.html` in a browser, or serve the folder with any static server, for example `python3 -m http.server`.

## Notes

* Prism.js 1.29.0 loads from the cdnjs CDN, so an internet connection is needed. The autoloader plugin fetches each language grammar when it is first used.
* All user text is inserted with `textContent`, never `innerHTML`, so snippet content cannot inject markup.
* Files: `index.html` (page), `styles.css` (look), `app.js` (logic and storage).
