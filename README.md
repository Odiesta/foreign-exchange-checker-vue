# Frontend Mentor - FX Checker solution

This is a solution to the [FX Checker challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/foreign-exchange-currency-converter). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [What I learned](#what-i-learned)
  - [Continued development](#continued-development)
  - [Useful resources](#useful-resources)
  - [AI Collaboration](#ai-collaboration)
- [Author](#author)

## Overview

### The challenge

Your users should be able to:

#### Converter

- Enter an amount to send and see it convert in real time as they type
- Pick the "send" and "receive" currencies from a searchable currency picker
- See the live exchange rate for the active pair (for example, `1 USD = 0.8530 EUR`)
- Swap the send and receive currencies with the swap button
- Favorite the active pair, and log a conversion to their history

#### Currency picker

- Search the full list of available currencies by code or name
- See currencies grouped into "Popular" and "Other currencies", each row showing the flag, code, and name
- See a check against the currency that's currently selected

#### Live markets ticker

- See a ticker of currency pairs, each with its current rate and 24-hour change (up or down)

#### Rate history

- View a line and area chart of the active pair's rate over time
- Switch the chart range between 1D, 1W, 1M, 3M, 1Y, and 5Y
- See the open, last, absolute change, and percentage change for the selected range

#### Compare

- See their send amount converted into a range of other currencies at once, each with its reference rate
- Pin or unpin any comparison row to their favorites

#### Favorites

- See their pinned pairs, each with its live rate and 24-hour change
- Load a pinned pair back into the converter by selecting its row
- Unpin a pair they no longer want to track

#### Conversion log

- See a log of conversions they've made, each showing the relative time, the pair, and the send and receive amounts
- Clear the whole log
- Delete an individual entry

#### UI & accessibility

- View the optimal layout for the interface depending on their device's screen size
- See hover and focus states for all interactive elements on the page
- Navigate the entire app using only their keyboard

### Screenshot

![](./screenshot1.png)
![](./screenshot2.png)

### Links

- Solution URL: [Frontendmentor](https://www.frontendmentor.io/solutions/foreign-exchange-using-vue-and-typescript-jX5jq9SYXW)
- Live Site URL: [Netlify](https://warm-speculoos-bf0715.netlify.app/)

## My process

### Built with

- Mobile-first workflow
- [Vue](https://vuejs.org/) - JS library
- Tailwind
- HeadlessUI
- ChartJS (Vue ChartJS)
- Frankfurter API
- Typescript

### What I learned

There is so much i learn in this project the best thing i learn is practicing my vue skill to the limit.

1. I learn to use Headless UI. Popover for Currency selection, ListBox for details component on mobile, Tab for tablet, desktop.
2. I learn to use ChartJS. This is really hard to do. i struggle the most here until decide to use AI for a way to set it step by step
3. Fetching currency data from API based on single currency, by range of date.
4. practicing vue skill such as ref, computed, watch, moustache, onMounted, unOnMounted, emit
5. using local storage to save favorites, conversion log, selected details
6. fetching multiple exchange for live rates
7. dealing with state for favorites, log conversion
8. formatting currency so it readable by any value of currency such as USD/EUR, USD/JPY, USD/IDR
9. refactoring each component from single file into components
10. practicing vue with typescript

### Continued development

I will improve the UI / Functionality when there is something worth adding. Maybe add more features or improving the existing features.

### Useful resources

- [HeadlessUI](https://headlessui.com/) really helped me implement complicated view for tab, list, popover
- [ChartJS](https://www.chartjs.org/) is a great library for charting especially for currency graph

### AI Collaboration

I use Antigravity IDE to ask question when i get stuck. I ask to show code when i really can't do it, also use gemini AI on web to give code for the Chart

## Author

- Frontend Mentor - [@Odiesta](https://www.frontendmentor.io/profile/Odiesta)
- X - [@OdiestaS](https://x.com/OdiestaS)
