# PagePulse

PagePulse is a full-stack website auditing tool that analyzes any webpage and provides useful SEO and performance-related information.

## Features

- HTTP Status
- Response Time
- Page Title
- Meta Description
- H1 Count
- Images Missing ALT Text
- Word Count
- Error Handling
- Responsive UI

## Tech Stack

Frontend
- React
- Vite
- Tailwind CSS
- Axios

Backend
- Node.js
- Express.js
- Axios
- Cheerio

Deployment
- Vercel
- Render

## API

POST /api/audit

Request

{
  "url": "[https://page-pulse-blond-nine.vercel.app/]"
}

Response

{
  "success": true,
  "status": 200,
  "responseTime": 210,
  "title": "...",
  "metaDescription": "...",
  "h1Count": 1,
  "missingAltImages": 0,
  "wordCount": 17
}
