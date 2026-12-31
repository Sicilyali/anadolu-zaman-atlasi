module.exports={ci:{
  collect:{staticDistDir:'./out',url:['http://localhost/','http://localhost/en/'],numberOfRuns:3,
    settings:{onlyCategories:['performance','seo','accessibility','best-practices'],chromeFlags:'--no-sandbox --enable-unsafe-swiftshader'}},
  assert:{assertions:{
    'categories:seo':['error',{minScore:1}],
    'categories:accessibility':['error',{minScore:0.9}],
    'categories:performance':['warn',{minScore:0.85}],
    'largest-contentful-paint':['warn',{maxNumericValue:2500}],
    'total-blocking-time':['warn',{maxNumericValue:300}],
    'errors-in-console':'error'
  }},
  upload:{target:'filesystem',outputDir:'./lh-report'}
}};
