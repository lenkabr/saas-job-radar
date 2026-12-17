
# CZ & SK SaaS Job Radar

A job monitoring dashboard that collects open roles from selected Czech and Slovak SaaS and technology companies in one place.

> 🚧 Work in progress — a working application with expanding company coverage, multiple data collection methods, and ongoing reliability improvements.

## Why I built this

I built SaaS Job Radar while looking for my next role.

There are a number of Czech and Slovak SaaS and technology companies I genuinely like and would consider working for, but I couldn't find one place that reliably showed me open positions across all of them.

Existing job boards help, but they only cover part of the market. That left me doing the same thing over and over again: opening dozens of company career pages to see whether anything new had appeared.

So instead of checking them manually every day, I decided to build the tool I wanted for myself.

SaaS Job Radar monitors selected companies, collects their current openings, normalizes the data, stores historical snapshots, and gives me one dashboard where I can see what's open and — importantly — what's new since the previous scan.

It also became a practical way for me to go deeper into Apify, APIs, web scraping, Node.js and PostgreSQL by building something I actually use.

## Current version

The application currently:

- monitors 27 selected Czech and Slovak SaaS and technology companies
- supports four different data collection methods
- uses Apify's AI Web Scraper for careers pages
- uses structured public APIs, including Greenhouse and Workable
- supports direct HTML scraping through Cheerio
- supports full-batch and selective company scraping
- normalizes jobs from different sources into one common format
- deduplicates job listings
- stores historical snapshots in PostgreSQL
- compares the latest company snapshot with the previous one
- identifies newly added roles
- categorizes roles into Product, Engineering, GTM, Customer Success and Other
- filters jobs by company origin, company and team
- displays everything in a simple web dashboard
- validates scraping responses before saving data
- provides batch-level reporting and failure details

## Data collection methods

Company career sites are not standardized, so the project uses multiple ingestion methods rather than relying on a single scraping approach.

| Method | Companies | Approach |
|---|---:|---|
| Apify AI Web Scraper | 21 | AI-powered structured data extraction |
| Greenhouse | 2 | Direct API |
| Workable | 2 | Direct API |
| Cheerio | 2 | Direct HTML parsing |
| **Total** | **27** | |

The preferred approach is to use structured APIs where available, direct HTML parsing where suitable, and AI-powered scraping for websites that require a more flexible extraction method.

This helps balance reliability, flexibility, execution speed and scraping costs.

### Apify

The application communicates with Apify through its API.

It starts an Actor run, polls its execution status, retrieves the resulting dataset, validates the response and normalizes the extracted jobs.

### Greenhouse and Workable

Companies using supported recruitment platforms can be monitored directly through their public job APIs, without running an Apify Actor.

### Cheerio

For career pages where job listings are accessible directly in HTML, the application uses Cheerio.

CSS selectors are defined individually in the company configuration, allowing the same scraping function to support different website structures without requiring a separate function for every company.

## How it works

1. Load the company configuration.
2. Select the appropriate data collection method.
3. Retrieve current job listings.
4. Validate and normalize the extracted data.
5. Categorize and deduplicate jobs.
6. Save a new company snapshot to PostgreSQL.
7. Compare historical snapshots to identify newly added roles.
8. Display the results in the web dashboard.

Regardless of the source, jobs are converted into the same internal structure:

- company
- company country
- job title
- department
- team
- location
- job URL
- scrape timestamp

Each successful scan creates a new snapshot rather than replacing previous data. This allows the application to track changes over time.

## Reliability and error handling

The application includes several mechanisms to improve data quality and prevent failed scrapes from corrupting historical snapshots.

- HTTP request timeouts
- Apify polling time limits
- Actor execution status validation
- API and dataset response validation
- empty website content detection for Apify results
- duplicate job detection
- database transactions
- independent error handling for each company
- batch execution summaries

Database transactions ensure that a company snapshot and its associated jobs are saved together. If a database operation fails, the transaction is rolled back.

A failed company scrape does not interrupt the entire batch. The application continues processing the remaining companies and reports failures at the end.

Valid zero-job results can still be saved, since a company may genuinely have no open positions.

## Running the scraper

Install project dependencies:

```bash
npm install
```

The application requires a configured PostgreSQL database and a `.env` file containing the necessary credentials:

```env
APIFY_TOKEN=your_apify_token
DB_PASSWORD=your_database_password
```

### Full batch

Scrape all configured companies:

```bash
node index.js
```

### Selective scraping

Scrape one company:

```bash
node index.js "Daktela"
```

Or multiple companies:

```bash
node index.js "Daktela" "Powerful Medical"
```

Selective scraping is particularly useful for testing individual sources, investigating failures and avoiding unnecessary Apify usage.

### Batch reporting

Each execution ends with a summary containing:

- number of companies processed
- successful scrapes
- failed scrapes
- total jobs saved
- failed companies and error details

## Tech stack

### Backend

- Node.js
- Express
- Axios

### Database

- PostgreSQL

### Frontend

- EJS

### Data collection

- Apify
- Apify AI Web Scraper
- Greenhouse Job Board API
- Workable API
- Cheerio

### Development

- VS Code
- Git
- GitHub

## Known limitations

- Career page structures and recruitment APIs may change over time.
- AI-powered extraction may occasionally miss or incorrectly extract job listings.
- A valid-looking response does not guarantee that all available jobs were captured.
- HTML selectors may require updates when companies redesign their career pages.
- Apify-powered scraping consumes platform credits.
- Job categorization currently uses keyword-based rules.
- Cheerio currently has unresolved moderate-severity transitive dependency vulnerabilities. The available automated fix requires a breaking downgrade, so compatible dependency updates will be reviewed separately.

## Future improvements

- Expand Czech and Slovak SaaS company coverage.
- Reduce reliance on AI-powered scraping where simpler methods are available.
- Automate recurring scraper execution.
- Improve detection of incomplete or unexpectedly empty results.
- Introduce notifications for newly published roles.
- Improve job categorization and filtering.
- Continue improving the dashboard and monitoring capabilities.

## Project status

The application is functional and has been tested across all 27 currently configured companies through full-batch and targeted executions.

This is an ongoing personal project focused on solving a real problem while developing practical experience with APIs, web scraping, backend development, data normalization and automation.
