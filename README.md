# Rakesh T — Developer Portfolio

Personal developer portfolio website for **Rakesh T**, MCA student at Chanakya University and aspiring Python & Software Developer.

## Project Structure

```text
rakesh-t-portfolio/
├── index.html
├── README.md
└── assets/
    ├── css/
    │   ├── style.css
    │   └── animations.css
    ├── img/
    │   ├── favicon.svg
    │   ├── profile-placeholder.svg
    │   ├── project-gaming.svg
    │   ├── project-farm.svg
    │   └── project-birthday.svg
    ├── js/
    │   ├── config.js
    │   └── main.js
    └── resume/
        └── Rakesh_T_Resume.html
```

## Quick Customization

Open `assets/js/config.js` to update:
- `socials` (Email, GitHub, LinkedIn URLs and display text)
- `resumeUrl` (e.g., `assets/resume/Rakesh_T_Resume.pdf`)
- `profileImage` (path to your headshot)
- `projects` (GitHub repository URLs and live demo URLs)
- `certifications` (optional array of verified certifications)


## Contact Form Message Log

The contact form can append submissions and UTC receipt times to a private Google Sheet using Google Apps Script. Follow [the setup guide](docs/google-sheets-contact-log.md) and set `messageLogEndpoint` in `assets/js/config.js` to the deployed web app URL.
