<h1 align="center">Dinner With Grandpa</h1>
<p align="center"><i>An interactive animated storybook, adapted from "Rabbit Stew"</i></p>

<p align="center">
  <img src="https://img.shields.io/badge/version-0.2.0-376E95?style=flat-square" alt="version">
  <img src="https://img.shields.io/badge/status-complete-1A7F37?style=flat-square" alt="status">
  <img src="https://img.shields.io/badge/Google%20Web%20Designer-16.3-4285F4?style=flat-square&logo=google&logoColor=white" alt="Google Web Designer">
  <img src="https://img.shields.io/badge/HTML5-browser-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/content-warning-376E95?style=flat-square" alt="content warning">
</p>

<p align="center">
  <a href="https://nncast.github.io/googlewebdesign-storybook/" target="_blank" rel="noopener noreferrer"><strong>Read It Online</strong></a> ·
  <a href="#read-the-storybook">Read the Storybook</a> ·
  <a href="#edit-the-project">Edit the Project</a> ·
  <a href="#project-structure">Project Structure</a> ·
  <a href="https://github.com/nncast/GoogleWebDesign-Storybook/releases" target="_blank" rel="noopener noreferrer">Release Notes</a>
</p>

**Dinner With Grandpa** is an interactive, animated picture-book adaptation of the short story ["Rabbit Stew"](https://www.scaryforkids.com/rabbit-stew/), designed and built in **Google Web Designer**.
It started as a UI/UX exercise in interactive design and grew into a 70-page illustrated story. With the title, settings, credits and ending screens, the full page deck has 80 pages, each with its own animation, music and sound.

> **Current version: v0.2.0**: read it online on any screen, one settings window for the whole story, a smoother opening and many button fixes. v0.1.0 was the first release (June 2024). See the [Release Notes](https://github.com/nncast/GoogleWebDesign-Storybook/releases) for details.

> **Content warning:** this storybook contains death, graphic violence, a suggestive reference to cannibalism, and **flashing lights**. The same warning is shown before the story begins.

<p align="center">
  <img src="https://github.com/user-attachments/assets/64089ab8-cdd7-409a-9305-503c72e37048" width="49%" alt="Storybook screenshot 1">
  <img src="https://github.com/user-attachments/assets/d8573c7b-8bea-42e9-9be7-c3e754592efe" width="49%" alt="Storybook screenshot 2">
</p>
<p align="center">
  <img src="https://github.com/user-attachments/assets/bbbb2d63-d67e-4040-b08d-0e73778dcfed" width="49%" alt="Storybook screenshot 3">
  <img src="https://github.com/user-attachments/assets/ee551d0b-95a3-4856-ab8b-e658aa929791" width="49%" alt="Storybook screenshot 4">
</p>

<p align="center"><sub>Screens from the storybook. <a href="https://nncast.github.io/googlewebdesign-storybook/">Read it online</a> to see the animation and hear the sound.</sub></p>

## Features

- **70-page illustrated story**, with animated transitions between pages
- **Tap navigation:** Next and Previous on every page, plus a Home button to return to the title screen
- **Soundtrack and sound effects:** background music and ambient sound (birds, a ticking clock, a kitchen, a passing car, wind) that change with the scene
- **Settings window** on every page: separate volume for music, sound effects and ambient sounds, story text typed or all at once, and flashing lights on or off. Your choices are remembered
- **Content warning** before the story, plus **Credits** and a **Replay** option at the end
- **Fits any screen:** computers, tablets and phones, by mouse or touch
- Runs in the browser, with no install needed to read it

## Read the storybook

**[Read it online](https://nncast.github.io/googlewebdesign-storybook/)** on a computer, tablet or phone. Turn your sound on. On a phone, turn it sideways to read more easily.

To read it from your own computer:

1. Click **Code → Download ZIP** on this page and extract it, or clone the repository:
   ```bash
   git clone https://github.com/nncast/GoogleWebDesign-Storybook.git
   ```
2. Open `gwd_preview_Storybook_Demo/index.html` in your browser.

Without an internet connection the story still works, with plainer fonts.

## Edit the project

1. Install [Google Web Designer](https://webdesigner.withgoogle.com/) (built with version 16.3).
2. Open `Storybook_Demo.html` in Google Web Designer.
3. Once only, add the settings component: in the **Components** panel, click the add button and choose `component/storybook-settings.zip`.
4. To test your changes, click **Preview** in the top-right corner and choose **Chrome**.

Every push to `main` publishes the build in `gwd_preview_Storybook_Demo/` to the online link, so update that build before you merge.

### Settings

The settings window is a component on one page, named **Settings**. Every settings button goes to that page, and the window opens over the page the reader is on. Never duplicate the Settings page.

It finds sounds by the start of their id: `Music_`, `SFX_` or `Ambient_`. Name new sounds that way and the window controls them.

## Project structure

| Path | What it is |
|---|---|
| `Storybook_Demo.html` | The Google Web Designer source document. Open this one to edit. |
| `assets/` | Illustrations, music and sound effects used by the source document |
| `gwd_preview_Storybook_Demo/` | Latest browser build, with its own copy of the assets. Open `index.html` to read the story. |
| `Storybook_Demo/` | An earlier published build from June 2024 |
| `component/` | The settings component: its source, the zip to install, and `build.mjs`, which updates every copy |
| `.github/workflows/pages.yml` | Publishes the online version |
| `storybook-settings.js` | The settings component used by the story. A copy: change the one in `component/` |
| `gwd*_min.js`, `gwd*_style.css` | Google Web Designer component runtime: page deck, tap areas, audio, gallery and so on |

## Credits

- **Storybook creators:** AC Adler Cuesta, Fajad Nashter Ballinan, Janelle Ann Castillo and Naz Aaron Ancheta. See [AUTHORS.md](AUTHORS.md).
- **Original story:** "Rabbit Stew," from [Scary For Kids](https://www.scaryforkids.com/rabbit-stew/)
