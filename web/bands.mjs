// Width is the uncropped plane width in degrees. A band covers continuous
// camera scales, independent of the CSS viewport and device pixel ratio.
export const bands=[
  {small:true,step:.35,min:32,max:96},
  {small:false,step:.12,min:28,max:60}
];
export function band(width,small){
  const {step,min,max}=bands[small?0:1];
  if(width<min||width>=max)return null;
  const i=Math.floor((width-min)/step);
  return {id:(small?'s':'w')+i,lo:min+i*step,hi:min+(i+1)*step,columns:small?128:210};
}
