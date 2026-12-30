import Document,{Html,Head,Main,NextScript} from 'next/document';
export default class AtlasDocument extends Document{
  render(){
    const lang=this.props.__NEXT_DATA__.page==='/en'?'en':'tr';
    return <Html lang={lang}><Head/><body><Main/><NextScript/></body></Html>;
  }
}
