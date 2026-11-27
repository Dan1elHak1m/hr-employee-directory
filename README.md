# HR Employee Directory

A clean, formal employee directory built to demonstrate HR digitalisation: add, edit, delete, search, filter, sort and export employee records, entirely in the browser.

**Live demo:** https://dan1elhak1m.github.io/hr-employee-directory/

## Features

- **Create, read, update, delete** employee records
- Form validation: required fields, email format, duplicate email check, phone format, no future join dates
- **Search** by name, email, ID, position or department (press `/` to jump to search)
- **Filter** by department and status
- **Sort** by any column (click a column heading)
- **Pagination** (8 records per page)
- Summary cards: total employees, active, on leave, departments
- **Export CSV** of the current results (opens in Excel)
- Confirmation before deleting or resetting data
- Responsive layout for desktop, tablet and phone
- Keyboard and screen-reader friendly (labels, focus states, live messages)
- Data saved in the browser with `localStorage`; one click to restore the sample data

## Tech

HTML5, CSS3 and vanilla JavaScript. No frameworks, no build step, no server.

## Run locally

Download or clone the repo and open `index.html` in a browser.

## Deploy on GitHub Pages

1. Push these files to the root of a GitHub repository.
2. Go to **Settings > Pages**.
3. Under "Build and deployment", choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. After a minute, the site is live at `https://<your-username>.github.io/<repo-name>/`.

## Notes

All names and details are fictional sample data. Nothing is sent to a server.

## Author

Daniel Hakim bin Rosli: [github.com/Dan1elHak1m](https://github.com/Dan1elHak1m)
