/** Local procedural WebGL sprite. No external textures, models or network calls. */
const vertex=`attribute vec2 position;varying vec2 uv;void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}`;
const fragment=`precision mediump float;
varying vec2 uv;uniform float time;uniform float style;uniform vec3 tint;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float n=0.,a=.5;for(int i=0;i<4;i++){n+=a*noise(p);p=mat2(1.6,-1.2,1.2,1.6)*p;a*=.5;}return n;}
void main(){vec2 p=(uv-.5)*2.;float r=length(p);float angle=atan(p.y,p.x);float t=time*.7;
 vec2 distort=vec2(fbm(p*3.+vec2(t,-t)),fbm(p*3.+vec2(-t,t)))-.5;
 float cloud=fbm(p*5.+distort*2.+vec2(t,-t));
 float spiral=pow(max(0.,sin(angle*3.+r*13.-t*4.+cloud*7.)),5.);
 float ring=pow(max(0.,sin(angle*6.+r*25.-t*5.+cloud*3.)),7.);
 float sphere=1.-smoothstep(.53,.77,r);float corona=(1.-smoothstep(.45,1.,r))*pow(cloud,2.);
 float core=exp(-r*r*(style>1.5?8.:18.));float strands=style<.5?spiral:(style>1.5?pow(max(0.,sin(p.x*35.+p.y*8.+cloud*4.-t*5.)),8.):ring);
 float energy=(cloud*.5+strands*.75)*sphere+corona*.9;
 vec3 col=tint*(.5+energy*1.4)+vec3(.72,.78,1.)*core*.9;
 float alpha=clamp(sphere*(.22+cloud*.6+strands*.28)+corona*.65+core*.7,0.,.94);
 gl_FragColor=vec4(clamp(col,0.,1.)*alpha,alpha);
}`;

class EnergyShader {
 readonly canvas=document.createElement('canvas');
 private gl:WebGLRenderingContext|null=null;
 private program:WebGLProgram|null=null;
 constructor(){
  const gl=this.canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!gl)return;
  const compile=(type:number,source:string)=>{const shader=gl.createShader(type);if(!shader)return null;gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null;}return shader;};
  const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);if(!vs||!fs)return;
  const program=gl.createProgram();if(!program)return;gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return;}
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.useProgram(program);const position=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);this.gl=gl;this.program=program;
 }
 draw(color:string,time:number,style:number,quality:'low'|'medium'|'high'){
  const gl=this.gl,program=this.program;if(!gl||!program||gl.isContextLost())return null;
  const size=quality==='low'?96:quality==='medium'?160:256;if(this.canvas.width!==size||this.canvas.height!==size){this.canvas.width=size;this.canvas.height=size;}
  const hex=/^#[\da-f]{6}$/i.test(color)?color:'#54dfff';gl.viewport(0,0,size,size);gl.useProgram(program);gl.uniform1f(gl.getUniformLocation(program,'time'),time);gl.uniform1f(gl.getUniformLocation(program,'style'),style);gl.uniform3f(gl.getUniformLocation(program,'tint'),parseInt(hex.slice(1,3),16)/255,parseInt(hex.slice(3,5),16)/255,parseInt(hex.slice(5,7),16)/255);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return this.canvas;
 }
}
let shader:EnergyShader|undefined;
export function energySprite(color:string,time:number,style:number,quality:'low'|'medium'|'high'){
 if(typeof document==='undefined')return null;
 shader??=new EnergyShader();return shader.draw(color,time,style,quality);
}
