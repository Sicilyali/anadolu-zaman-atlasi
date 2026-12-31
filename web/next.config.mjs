const basePath=process.env.ATLAS_PATH || '';
export default {
  output:'export', basePath, trailingSlash:true, poweredByHeader:false,
  env:{NEXT_PUBLIC_PATH:basePath,NEXT_PUBLIC_ARCHIVE:process.env.ATLAS_ARCHIVE||''},
  devIndicators:false,
  experimental:{cpus:2}
}
