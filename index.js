const axios = require("axios");
const cheerio = require("cheerio");
const { Pool } = require("pg");
require("dotenv").config();
axios.defaults.timeout = 30000;

const companies = require("./companies");


const selectedNames = process.argv.slice(2);

const companiesToScrape = selectedNames.length
  ? companies.filter((company) =>
      selectedNames.some(
        (name) => name.toLowerCase() === company.name.toLowerCase()
      )
    )
  : companies;


const token = process.env.APIFY_TOKEN;
const actorId = "apify~ai-web-scraper";

const db = new Pool({
  user: "postgres",
  host: "localhost",
  database: "saas_job_radar",
  password: process.env.DB_PASSWORD,
  port: 5432,
});

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Normalize different departments/job titles into our main team categories
function getTeam(department, jobTitle) {
  const text = `${department || ""} ${jobTitle || ""}`.toLowerCase();

  // Product
  if (
    text.includes("product manager") ||
    text.includes("product management") ||
    text.includes("product design") ||
    text.includes("product designer") ||
    text.includes("product owner")
  ) {
    return "Product";
  }

  // Engineering
  if (
    text.includes("engineer") ||
    text.includes("engineering") ||
    text.includes("developer") ||
    text.includes("devops") ||
    text.includes("site reliability") ||
    text.includes("software")
  ) {
    return "Engineering";
  }

  // Customer Success
  if (
    text.includes("customer success") ||
    text.includes("customer experience")
  ) {
    return "Customer Success";
  }

  // GTM
  if (
    text.includes("sales") ||
    text.includes("account executive") ||
    text.includes("account manager") ||
    text.includes("business development") ||
    text.includes("marketing") ||
    text.includes("growth") ||
    text.includes("revenue") ||
    text.includes("partnership") ||
    text.includes("partner manager") ||
    text.includes("gtm")
  ) {
    return "GTM";
  }

  return "Other";
}

// Remove duplicate jobs that have the same URL
function deduplicateJobs(jobs) {
  const uniqueJobs = new Map();

  for (const job of jobs) {
    const jobKey = `${job.company}|${job.jobTitle}|${job.jobUrl}`;

if (!uniqueJobs.has(jobKey)) {
  uniqueJobs.set(jobKey, job);
}
  }

  return Array.from(uniqueJobs.values());
}

function cleanText(value) {
  if (typeof value !== "string") {
    return value;
  }

  return value.replace(/\u0000/g, "");
}

// -------------------------
// WORKABLE
// -------------------------

async function scrapeWorkableCompany(company) {
  console.log(`Fetching ${company.name} jobs from Workable...`);

  const url = `https://www.workable.com/api/accounts/${company.workableSlug}?details=true`;

  const response = await axios.get(url);

  const jobs = response.data?.jobs;

if (!Array.isArray(jobs)) {
  throw new Error("Invalid jobs API response");
}
  const scrapedAt = new Date().toISOString();

  const normalizedJobs = jobs.map((job) => {
    const department = job.department || null;

    return {
      company: company.name,
      companyCountry: company.country,
      jobTitle: job.title,
      department: department,
      team: getTeam(department, job.title),
      location: job.location?.location_str || job.location || null,
      jobUrl: job.url,
      scrapedAt,
    };
  });

  const uniqueJobs = deduplicateJobs(normalizedJobs);

  console.log(
    `Found ${uniqueJobs.length} unique jobs for ${company.name}.`
  );

  return {
    jobs: uniqueJobs,
    scrapedAt,
  };
}

// -------------------------
// GREENHOUSE
// -------------------------

async function scrapeGreenhouseCompany(company) {
  console.log(`Fetching ${company.name} jobs from Greenhouse...`);

  const url = `https://boards-api.greenhouse.io/v1/boards/${company.greenhouseBoard}/jobs?content=true`;

  const response = await axios.get(url);

  const jobs = response.data?.jobs;

if (!Array.isArray(jobs)) {
  throw new Error("Invalid jobs API response");
}
  const scrapedAt = new Date().toISOString();

  const normalizedJobs = jobs.map((job) => {
    const department = null;

    return {
      company: company.name,
      companyCountry: company.country,
      jobTitle: job.title,
      department: department,
      team: getTeam(department, job.title),
      location: job.location?.name || null,
      jobUrl: job.absolute_url,
      scrapedAt,
    };
  });

  const uniqueJobs = deduplicateJobs(normalizedJobs);

  console.log(
    `Found ${uniqueJobs.length} unique jobs for ${company.name}.`
  );

  return {
    jobs: uniqueJobs,
    scrapedAt,
  };
}

// -------------------------
// CHEERIO
// -------------------------

async function scrapeCheerioCompany(company) {
  console.log(`Fetching ${company.name} jobs using Cheerio...`);

  const response = await axios.get(company.careersUrl);
  const $ = cheerio.load(response.data);
  const scrapedAt = new Date().toISOString();
  const selectors = company.selectors;
  const jobs = [];

  if (!selectors) {
    throw new Error("Missing Cheerio selectors");
  }

  $(selectors.jobLink).each((i, el) => {
    const href = $(el).attr("href");
    const jobTitle = $(el)
      .find(selectors.jobTitle)
      .first()
      .text()
      .trim();

    if (!href || !jobTitle) return;

    const jobUrl = new URL(href, company.careersUrl);

    if (
      jobUrl.origin !== new URL(company.careersUrl).origin ||
      !jobUrl.pathname.startsWith(selectors.urlPrefix) ||
      jobUrl.pathname === selectors.urlPrefix
    ) {
      return;
    }

    const department = selectors.department
      ? $(el).find(selectors.department).first().text().trim()
      : null;

    const location = selectors.location
      ? $(el)
          .find(selectors.location)
          .eq(selectors.locationIndex ?? 0)
          .text()
          .trim()
      : null;

    jobs.push({
      company: company.name,
      companyCountry: company.country,
      jobTitle,
      department: department || null,
      team: getTeam(department, jobTitle),
      location: location || null,
      jobUrl: jobUrl.href,
      scrapedAt,
    });
  });

  const uniqueJobs = deduplicateJobs(jobs);

  console.log(
    `Found ${uniqueJobs.length} unique jobs for ${company.name}.`
  );

  return { jobs: uniqueJobs, scrapedAt };
}

// -------------------------
// APIFY
// -------------------------

async function scrapeCompany(company) {
  console.log(`Starting scrape for ${company.name}...`);

  const input = {
    startUrls: [
      {
        url: company.careersUrl,
      },
    ],
    extractionMode: "single",
    maxCrawlDepth: 0,
    prompt: `Find all currently open job positions listed on this page.

IMPORTANT:
The jobs may be displayed directly on the careers page rather than on separate job pages.

For every visible open position, extract:
- jobTitle
- department
- location
- jobUrl

If the job title links to an individual job description, use that URL as jobUrl.
Otherwise use the careers page URL.

Do not require an Apply button or separate job page for a position to count as an open job.

Only include actual currently open positions.
Do not include country filters, departments, general careers links, or "send us your resume" sections.
Do not invent information.`,
  };

  const url = `https://api.apify.com/v2/acts/${actorId}/runs?token=${token}`;

  const response = await axios.post(url, input);

  console.log(`${company.name} Actor started!`);
  console.log("Run ID:", response.data.data.id);
  console.log("Dataset ID:", response.data.data.defaultDatasetId);

  const runId = response.data.data.id;
  let status = response.data.data.status;
  const pollingStartedAt = Date.now();
const maxPollingTime = 5 * 60 * 1000;

  while (
    status !== "SUCCEEDED" &&
    status !== "FAILED" &&
    status !== "ABORTED" &&
    status !== "TIMED-OUT"
  ) {
    if (Date.now() - pollingStartedAt >= maxPollingTime) {
  throw new Error("Apify polling exceeded 5 minutes");
}
    console.log(`${company.name} status: ${status}`);

    await wait(5000);

    const runResponse = await axios.get(
      `https://api.apify.com/v2/actor-runs/${runId}?token=${token}`
    );

    status = runResponse.data.data.status;
  }

  if (status !== "SUCCEEDED") {
    throw new Error(
      `${company.name} scrape ended with status: ${status}`
    );
  }

  console.log(`${company.name} scrape finished!`);

  const datasetId = response.data.data.defaultDatasetId;

  const datasetResponse = await axios.get(
    `https://api.apify.com/v2/datasets/${datasetId}/items?token=${token}`
  );

 const datasetItem = datasetResponse.data?.[0];

if (!datasetItem || !Array.isArray(datasetItem.data)) {
  throw new Error("Invalid Apify dataset response");
}

if (
  typeof datasetItem.markdown !== "string" ||
  !datasetItem.markdown.trim()
) {
  throw new Error("Apify returned empty website content");
}

const jobs = datasetItem.data;
  const scrapedAt = new Date().toISOString();

  const normalizedJobs = jobs.map((job) => {
    return {
      company: company.name,
      companyCountry: company.country,
      jobTitle: job.jobTitle,
      department: job.department,
      team: getTeam(job.department, job.jobTitle),
      location: job.location,
      jobUrl:
  company.name === "Better Stack"
    ? company.careersUrl
    : job.jobUrl,
      scrapedAt,
    };
  });

  const uniqueJobs = deduplicateJobs(normalizedJobs);

  console.log(
    `Found ${uniqueJobs.length} unique jobs for ${company.name}.`
  );

  return {
    jobs: uniqueJobs,
    scrapedAt,
  };
}

// -------------------------
// DATABASE
// -------------------------

async function saveJob(job, scrapeId, client) {
  await client.query(
    `INSERT INTO jobs
      (
        company,
        company_country,
        job_title,
        department,
        team,
        location,
        job_url,
        scraped_at,
        scrape_id
      )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      cleanText(job.company),
      cleanText(job.companyCountry),
      cleanText(job.jobTitle),
      cleanText(job.department),
      cleanText(job.team),
      cleanText(job.location),
      cleanText(job.jobUrl),
      job.scrapedAt,
      scrapeId,
    ]
  );
}

async function saveScrape(company, scrapedAt, client) {
  const result = await client.query(
    `INSERT INTO scrapes (company, scraped_at)
     VALUES ($1, $2)
     RETURNING id`,
    [company, scrapedAt]
  );

  return result.rows[0].id;
}

async function saveSnapshot(company, jobs, scrapedAt) {
  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const scrapeId = await saveScrape(
      company,
      scrapedAt,
      client
    );

    for (const job of jobs) {
      await saveJob(job, scrapeId, client);
    }

    await client.query("COMMIT");

    return scrapeId;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}


// -------------------------
// RUN FULL BATCH
// -------------------------


async function main() {
  if (companiesToScrape.length === 0) {
    console.log("No matching companies found.");
    await db.end();
    return;
  }

  console.log(`Scraping ${companiesToScrape.length} companies.`);

let successfulCompanies = 0;
let totalJobs = 0;
const failedCompanies = [];
  for (const company of companiesToScrape) {

    try {
      let result;

      
if (company.sourceType === "workable") {
  result = await scrapeWorkableCompany(company);
} else if (company.sourceType === "greenhouse") {
  result = await scrapeGreenhouseCompany(company);
} else if (company.sourceType === "cheerio") {
  result = await scrapeCheerioCompany(company);
} else {
  result = await scrapeCompany(company);
}


      const { jobs, scrapedAt } = result;

      console.log(
        `Job Radar received ${jobs.length} jobs from ${company.name}.`
      );

      const scrapeId = await saveSnapshot(
  company.name,
  jobs,
  scrapedAt
);

console.log(`Created scrape #${scrapeId}.`);

      console.log(
        `Saved ${jobs.length} jobs from ${company.name}.`
      );
      successfulCompanies++;
totalJobs += jobs.length;
    } catch (error) {
  failedCompanies.push({
    company: company.name,
    reason: error.message,
  });

  console.error(
    `❌ ${company.name} failed:`,
    error.message
  );
}
  }

  console.log("\n-------------------------");
console.log("BATCH SUMMARY");
console.log("-------------------------");
console.log(`Companies processed: ${companiesToScrape.length}`);
console.log(`Successful: ${successfulCompanies}`);
console.log(`Failed: ${failedCompanies.length}`);
console.log(`Total jobs saved: ${totalJobs}`);

if (failedCompanies.length > 0) {
  console.log("\nFailed companies:");

  for (const failure of failedCompanies) {
    console.log(`- ${failure.company}: ${failure.reason}`);
  }
}

console.log("-------------------------");

  await db.end();
}

main();