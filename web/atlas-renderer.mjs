// Narrow WebGL2 backend for the atlas's single Three.js double-sided plane.
// The camera, mesh, buffers, textures, uniforms and GLSL are the existing ones.
// Changes to this contract require the pixel and interaction tests.
export class WebGLRenderer {
  constructor({canvas,alpha,antialias}){
    const gl=canvas.getContext('webgl2',{alpha,antialias});
    if(!gl)throw Error('WebGL2');
    this.gl=gl;
    this.canvas=canvas;
    this.capabilities={maxTextureSize:gl.getParameter(gl.MAX_TEXTURE_SIZE)};
    this.ratio=1;
    canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
    canvas.addEventListener('webglcontextrestored',()=>{
      this.compile(this.scene);
      if(this.camera)this.render(this.scene,this.camera);
    });
  }
  setPixelRatio(d){this.ratio=d}
  setSize(w,h){
    this.canvas.width=Math.floor(w*this.ratio);
    this.canvas.height=Math.floor(h*this.ratio);
    this.gl.viewport(0,0,this.canvas.width,this.canvas.height);
  }
  compile(scene){
    this.scene=scene;
    this.textures=new WeakMap();
    this.geometry=null;
    const gl=this.gl,m=scene.children[0].material;
    this.aniso=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
    const program=this.program=gl.createProgram();
    function shader(kind,src){
      const s=gl.createShader(kind);
      gl.shaderSource(s,'#version 300 es\nprecision highp float;precision highp int;\n'+src);
      gl.compileShader(s);
      gl.attachShader(program,s);
      gl.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER,'#define varying out\nuniform mat4 projectionMatrix,modelViewMatrix;in vec3 position;in vec2 uv;'+m.vertexShader);
    shader(gl.FRAGMENT_SHADER,'#define varying in\n#define texture2D texture\n#define gl_FragColor color\nout highp vec4 color;'+m.fragmentShader);
    gl.linkProgram(program);
    this.locations=null;
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  }
  bind(tex,unit){
    const g=this.gl,t=g.TEXTURE_2D,an=this.aniso;
    g.activeTexture(g.TEXTURE0+unit);
    let entry=this.textures.get(tex);
    if(!entry){
      const handle=g.createTexture();
      this.textures.set(tex,entry={handle,version:-1});
      const free=()=>{g.deleteTexture(handle);tex.removeEventListener('dispose',free)};
      tex.addEventListener('dispose',free);
      g.bindTexture(t,handle);
      const {width,height}=tex.image;
      const levels=tex.generateMipmaps?1+Math.floor(Math.log2(Math.max(width,height))):1;
      g.texStorage2D(t,levels,g.RGBA8,width,height);
      g.texParameteri(t,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);
      g.texParameteri(t,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
      g.texParameteri(t,g.TEXTURE_MIN_FILTER,tex.generateMipmaps?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);
      g.texParameteri(t,g.TEXTURE_MAG_FILTER,g.LINEAR);
      if(an)g.texParameterf(t,an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(tex.anisotropy,g.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    }else g.bindTexture(t,entry.handle);
    if(entry.version!==tex.version){
      g.texSubImage2D(t,0,0,0,g.RGBA,g.UNSIGNED_BYTE,tex.image);
      if(tex.generateMipmaps)g.generateMipmap(t);
      entry.version=tex.version;
    }
  }
  render(scene,camera){
    const g=this.gl,p=this.program,mesh=scene.children[0],geo=mesh.geometry;
    this.camera=camera;
    if(g.isContextLost())return;
    if(!this.locations){
      if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
      this.locations={};
      g.useProgram(p);
      for(const name of ['projectionMatrix','modelViewMatrix',...Object.keys(mesh.material.uniforms)])
        this.locations[name]=g.getUniformLocation(p,name);
      for(const [i,name] of ['older','newer','rightMap'].entries())g.uniform1i(this.locations[name],i);
    }
    if(this.geometry!==geo){
      const buffers=[];
      for(const key of ['position','uv','index']){
        const b=g.createBuffer(),index=key==='index',target=index?g.ELEMENT_ARRAY_BUFFER:g.ARRAY_BUFFER;
        buffers.push(b);
        g.bindBuffer(target,b);
        const attr=index?geo.index:geo.attributes[key];
        g.bufferData(target,attr.array,g.STATIC_DRAW);
        if(!index){
          const slot=g.getAttribLocation(p,key);
          g.enableVertexAttribArray(slot);
          g.vertexAttribPointer(slot,attr.itemSize,g.FLOAT,false,0,0);
        }
      }
      geo.addEventListener('dispose',()=>buffers.forEach(b=>g.deleteBuffer(b)));
      this.geometry=geo;
      this.positionBuffer=buffers[0];
      this.positionVersion=geo.attributes.position.version;
    }else if(geo.attributes.position.version!==this.positionVersion){
      g.bindBuffer(g.ARRAY_BUFFER,this.positionBuffer);
      g.bufferSubData(g.ARRAY_BUFFER,0,geo.attributes.position.array);
      this.positionVersion=geo.attributes.position.version;
    }
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    mesh.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse,mesh.matrixWorld);
    const loc=this.locations,u=mesh.material.uniforms;
    g.uniformMatrix4fv(loc.projectionMatrix,false,camera.projectionMatrix.elements);
    g.uniformMatrix4fv(loc.modelViewMatrix,false,mesh.modelViewMatrix.elements);
    for(const key of ['cut','sweep','f'])g.uniform1f(loc[key],u[key].value);
    this.bind(u.older.value,0);
    this.bind(u.newer.value,1);
    this.bind(u.rightMap.value,2);
    g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
    g.drawElements(g.TRIANGLES,geo.index.count,geo.index.array instanceof Uint32Array?g.UNSIGNED_INT:g.UNSIGNED_SHORT,0);
  }
}
