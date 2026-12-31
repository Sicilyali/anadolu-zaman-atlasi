import Atlas,{getStaticProps as baseProps} from './index';
export const config={unstable_runtimeJS:false};
export function getStaticProps(){
  return {props:{...baseProps().props,en:true}};
}
export default Atlas;
