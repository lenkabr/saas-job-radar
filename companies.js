const companies = [
  {
    name: "Productboard",
    country: "Czechia",
    careersUrl: "https://www.productboard.com/careers/open-positions/",
  },
  {
    name: "Apify",
    country: "Czechia",
    careersUrl: "https://apify.com/jobs#open-positions",
  },
  {
  name: "CloudTalk",
  country: "Slovakia",
  sourceType: "workable",
  workableSlug: "cloudtalk",
  careersUrl: "https://apply.workable.com/cloudtalk/",
},
  {
    name: "Slido",
    country: "Slovakia",
    careersUrl: "https://www.slido.com/careers#positions",
  },
  {
  name: "Mews",
  country: "Czechia",
  sourceType: "greenhouse",
  greenhouseBoard: "mewssystems",
  careersUrl: "https://www.mews.com/en/careers#open-positions",
},
  {
    name: "Better Stack",
    country: "Czechia",
    careersUrl: "https://betterstack.com/careers",
  },
  {
  name: "Make",
  country: "Czechia",
  sourceType: "greenhouse",
  greenhouseBoard: "make",
  careersUrl: "https://www.make.com/careers#open-positions",
},
  {
    name: "Rossum",
    country: "Czechia",
    careersUrl: "https://rossum.ai/careers/",
  },
  {
    name: "Keboola",
    country: "Czechia",
    careersUrl: "https://www.keboola.com/about/jobs",
  },
  {
    name: "Ataccama",
    country: "Czechia",
    careersUrl: "https://jobs.ataccama.com/?limit=7#one-team",
  },
  {
    name: "Phrase",
    country: "Czechia",
    careersUrl: "https://phrase.com/careers/jobs/",
  },
  {
    name: "GoodData",
    country: "Czechia",
    careersUrl: "https://www.gooddata.ai/company/careers/open-positions/",
  },
  {
    name: "Bloomreach",
    country: "Slovakia",
    careersUrl: "https://www.bloomreach.com/en/careers#operations",
  },
  {
    name: "Kontent.ai",
    country: "Czechia",
    careersUrl: "https://kontent.ai/careers/#jobs",
  },
  {
    name: "Luigi's Box",
    country: "Slovakia",
    careersUrl: "https://www.luigisbox.com/careers/#open-roles",
  },
  {
    name: "Shoptet",
    country: "Czechia",
    careersUrl: "https://kariera.shoptet.cz/#jobs",
  },
  {
  name: "Kentico",
  country: "Czechia",
  careersUrl: "https://jobs.kentico.com/job-opportunities",
},
{
  name: "Dataddo",
  country: "Czechia",
  careersUrl: "https://www.dataddo.com/careers/#open-positions",
},
{
  name: "Kiwi.com",
  country: "Czechia",
  careersUrl: "https://jobs.kiwi.com/jobs/",
},
{
  name: "Duvo",
  country: "Czechia",
  careersUrl: "https://www.duvo.ai/careers#open-roles",
},
  {
  name: "Daktela",
  country: "Czechia",
  sourceType: "cheerio",
  careersUrl: "https://daktela.com/resources/open-positions",
  selectors: {
    jobLink: 'a[href]',
    jobTitle: ".job-title",
    department: ".job-department",
    location: ".job-location",
    urlPrefix: "/careers/",
  },
},
  {
    name: "Datamole",
    country: "Czechia",
    careersUrl: "https://www.datamole.ai/careers#open-positions",
  },
  {
    name: "Supernova",
    country: "Czechia",
    careersUrl: "https://www.supernova.io/careers",
  },

  {
    name: "Raynet",
    country: "Czechia",
    careersUrl: "https://raynetcrm.sk/kariera/",
  },
  {
    name: "ROI Hunter",
    country: "Czechia",
    sourceType: "workable",
    workableSlug: "roi-hunter",
    careersUrl: "https://apply.workable.com/roi-hunter/",
  },
  {
    name: "Smartsupp",
    country: "Czechia",
    careersUrl: "https://smartsupp.recruitee.com/",
  },

 {
  name: "Powerful Medical",
  country: "Slovakia",
  sourceType: "cheerio",
  careersUrl: "https://www.powerfulmedical.com/careers/",
  selectors: {
    jobLink: 'a[href]',
    jobTitle: "strong.pm-h4",
    location: "span",
    locationIndex: 1,
    urlPrefix: "/careers/",
  },
},

];

module.exports = companies;