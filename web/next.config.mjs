const basePath=process.env.ATLAS_PATH || '';
export default {
  output:'export', basePath, trailingSlash:true, poweredByHeader:false,
  env:{NEXT_PUBLIC_PATH:basePath},
  devIndicators:false,
  experimental:{cpus:2}
}
