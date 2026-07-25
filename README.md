# PagePulse

PagePulse is a full-stack website auditing tool that analyzes any webpage and provides useful SEO and performance-related information such as HTTP status, response time, title, meta description, heading count, image accessibility, and word count.

## Live Demo

- Frontend: https://page-pulse-blond-nine.vercel.app/
- Backend: https://pagepulse-backend-qfrv.onrender.com/

---

## Features

- Website URL auditing
- HTTP Status detection
- Response Time measurement
- Page Title extraction
- Meta Description extraction
- H1 tag counting
- Total Images count
- Images missing ALT text detection
- Approximate Word Count
- Error handling for invalid URLs, timeouts, and non-HTML pages
- Responsive React UI

---

## Tech Stack

### Frontend

- React
- Vite
- Tailwind CSS
- Axios

### Backend

- Node.js
- Express.js
- Axios
- Cheerio

### Deployment

- Vercel
- Render

---

## Project Structure

```
PagePulse/
│
├── client/
│   ├── components/
│   ├── services/
│   └── src/
│
├── server/
│   ├── controllers/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   └── tests/
```

---

## Setup

### Clone Repository

```bash
git clone <repository-url>
cd PagePulse
```

### Backend

```bash
cd server
npm install
npm start
```

Runs on:

```
http://localhost:5000
```

### Frontend

```bash
cd client
npm install
npm run dev
```

Runs on:

```
http://localhost:5173
```

---

## API Contract

### Endpoint

```
POST /api/audit
```

### Request

```json
{
  "url": "https://example.com"
}
```

### Successful Response

```json
{
  "success": true,
  "status": 200,
  "responseTime": 210,
  "title": "Example Domain",
  "metaDescription": "Example description",
  "h1Count": 1,
  "totalImages": 2,
  "missingAltImages": 1,
  "wordCount": 17
}
```

---

## Testing

The backend includes tests for the parsing logic using **Vitest**.

Run the tests:

```bash
cd server
npm test
```

Test coverage includes:

- Happy path (valid HTML)
- Invalid URL
- Non-HTML response

---

## Design Decisions

### 1. Layered Backend Architecture

The backend is divided into routes, controllers, services, and utilities. This separation keeps business logic independent from request handling, making the code easier to maintain and test.

### 2. Axios + Cheerio

Axios is used for fetching webpage content, while Cheerio parses the HTML efficiently on the server. This combination provides a lightweight and reliable way to extract SEO-related information.

### 3. Component-Based React UI

The frontend is built using reusable React components such as `UrlForm`, `ResultCard`, and `AuditResult`. This improves readability, reduces code duplication, and makes future enhancements easier.

---

## Future Improvements

- Lighthouse integration
- Performance scoring
- Accessibility scoring
- Export reports as PDF
- Historical audit tracking

---

## Built For

Built for **Digital Heroes Training Task**.
