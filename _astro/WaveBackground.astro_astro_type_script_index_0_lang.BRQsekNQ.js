var e=document.querySelector(`[data-wave]`),t=e?.getContext(`webgl`,{antialias:!1,alpha:!0,premultipliedAlpha:!0,powerPreference:`low-power`});if(e&&t){let n=Number(e.dataset.intensity??1),r=matchMedia(`(prefers-reduced-motion: reduce)`).matches,i=innerWidth<700,a=(e,n)=>{let r=t.createShader(e);if(t.shaderSource(r,n),t.compileShader(r),!t.getShaderParameter(r,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(r)??`shader`);return r},o=e=>{let n=t.createProgram();if(t.attachShader(n,a(t.VERTEX_SHADER,`
      attribute vec2 a_xz;
      uniform mat4 u_vp;
      uniform float u_time;
      uniform vec2 u_mouse;
      uniform float u_mouseAmp;
      uniform float u_energy;
      uniform vec3 u_rip[4];
      uniform float u_size;
      varying float v_h;
      varying float v_x;
      varying float v_far;
      void main() {
        float x = a_xz.x;
        float z = a_xz.y;
        float t = u_time;
        float h = sin(x * 0.14 + t * 0.45) * 2.0 + sin(z * 0.17 - t * 0.38) * 1.7;
        h *= 1.0 + u_energy * 0.6;
        float d = length(vec2(x, z) - u_mouse);
        h += u_mouseAmp * sin(d * 0.8 - t * 3.0) * 2.6 * exp(-d * 0.18);
        for (int i = 0; i < 4; i++) {
          float age = t - u_rip[i].z;
          if (age > 0.0 && age < 6.0) {
            float dr = length(vec2(x, z) - u_rip[i].xy);
            float front = dr - age * 9.0;
            h += sin(front * 0.8) * 3.2 * exp(-abs(front) * 0.3) * (1.0 - age / 6.0);
          }
        }
        v_h = h;
        v_x = x;
        gl_Position = u_vp * vec4(x, h, z, 1.0);
        v_far = clamp(gl_Position.w / 95.0, 0.0, 1.0);
        gl_PointSize = clamp(u_size * (1.0 + h * 0.06) * 30.0 / gl_Position.w, 1.0, u_size * 2.2);
      }`)),t.attachShader(n,a(t.FRAGMENT_SHADER,e)),t.bindAttribLocation(n,0,`a_xz`),t.linkProgram(n),!t.getProgramParameter(n,t.LINK_STATUS))throw Error(t.getProgramInfoLog(n)??`link`);return n};try{let a=o(`
      precision mediump float;
      varying float v_h;
      varying float v_x;
      varying float v_far;
      uniform float u_alpha;
      vec3 tint() {
        float k = clamp(v_h * 0.12 + 0.5, 0.0, 1.0);
        vec3 deep = vec3(0.58, 0.64, 0.74);
        vec3 crest = vec3(0.31, 0.27, 0.90);
        return mix(deep, crest, smoothstep(0.25, 0.95, k));
      }
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        if (r > 1.0) discard;
        float a = (1.0 - r * r) * (1.0 - v_far * 0.85) * u_alpha;
        gl_FragColor = vec4(tint() * a, a);
      }`),s=i?56:110,c=i?38:70,l=new Float32Array(s*c*2);for(let e=0;e<c;e++)for(let t=0;t<s;t++){let n=(e*s+t)*2;l[n]=-52+t/(s-1)*104,l[n+1]=10-e/(c-1)*76}let u=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,u),t.bufferData(t.ARRAY_BUFFER,l,t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.clearColor(0,0,0,0);let d=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],f=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},p=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],m=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],h=58*Math.PI/180,g=(e,t,n)=>{let r=1/Math.tan(h/2),i=1/(t-n);return[r/e,0,0,0,0,r,0,0,0,0,(n+t)*i,-1,0,0,2*n*t*i,0]},_=(e,t)=>{let n=f(d(e,t)),r=f(p([0,1,0],n)),i=p(n,r);return{m:[r[0],i[0],n[0],0,r[1],i[1],n[1],0,r[2],i[2],n[2],0,-m(r,e),-m(i,e),-m(n,e),1],x:r,y:i,z:n}},v=(e,t)=>{let n=Array(16).fill(0);for(let r=0;r<4;r++)for(let i=0;i<4;i++)for(let a=0;a<4;a++)n[r*4+i]+=e[a*4+i]*t[r*4+a];return n},y=(e,n)=>t.getUniformLocation(e,n),b=[a].map(e=>({p:e,vp:y(e,`u_vp`),time:y(e,`u_time`),mouse:y(e,`u_mouse`),mouseAmp:y(e,`u_mouseAmp`),energy:y(e,`u_energy`),rip:y(e,`u_rip`),size:y(e,`u_size`),alpha:y(e,`u_alpha`)})),x=0,S=0,C=1,w=()=>{C=Math.min(1.5,window.devicePixelRatio||1),x=innerWidth,S=innerHeight,e.width=Math.round(x*C),e.height=Math.round(S*C),t.viewport(0,0,e.width,e.height),H()},T=0,E=0,D=!1,O=0,k=0,A=scrollY,j=[0,0,-100,0,0,-100,0,0,-100,0,0,-100],M=0,N=[0,-20],P=0,F=()=>{let e=document.documentElement.scrollHeight-innerHeight;return e>0?Math.min(1,Math.max(0,scrollY/e)):0},I=e=>{let t=F(),n=[P*5,12+t*5,14-t*6],r=[Math.sin(t*4)*8,-6,-22],i=_(n,r);return{eye:n,view:i,vp:v(g(e,.5,220),i.m)}},L=(e,t)=>{let n=T/x*2-1,r=1-E/S*2,i=Math.tan(h/2),a=[-e.view.z[0],-e.view.z[1],-e.view.z[2]],o=f([a[0]+e.view.x[0]*n*i*t+e.view.y[0]*r*i,a[1]+e.view.x[1]*n*i*t+e.view.y[1]*r*i,a[2]+e.view.x[2]*n*i*t+e.view.y[2]*r*i]);if(o[1]>=-.01)return null;let s=-e.eye[1]/o[1];return[e.eye[0]+o[0]*s,e.eye[2]+o[2]*s]},R=performance.now(),z=0,B=!0,V=a=>{if(z=0,!B)return;let o=r?8:(a-R)/1e3;e.style.setProperty(`--wave-o`,String(Math.max(.5,1-scrollY/(innerHeight*1.4))));let l=x/S,u=I(l);if(!r){let e=scrollY-A;A=scrollY,k=Math.min(1.6,k*.94+Math.abs(e)*.004),O+=(+!!D-O)*.08;let t=D?L(u,l):null;t&&(N[0]+=(t[0]-N[0])*.25,N[1]+=(t[1]-N[1])*.25)}t.clear(t.COLOR_BUFFER_BIT),((e,i,a,s,c)=>{t.useProgram(e.p),t.uniformMatrix4fv(e.vp,!1,u.vp),t.uniform1f(e.time,o),t.uniform2f(e.mouse,N[0],N[1]),t.uniform1f(e.mouseAmp,r?0:O),t.uniform1f(e.energy,r?0:k),t.uniform3fv(e.rip,j),t.uniform1f(e.size,c*C),t.uniform1f(e.alpha,a*n),t.drawArrays(t.POINTS,0,s)})(b[0],0,i?.22:.34,s*c,i?1.5:1.8),r||(z=requestAnimationFrame(V))},H=()=>{!z&&B&&(z=requestAnimationFrame(V))};addEventListener(`pointermove`,e=>{T=e.clientX,E=e.clientY,D=!0,P+=(e.clientX/innerWidth*2-1-P)*.05},{passive:!0}),document.documentElement.addEventListener(`pointerleave`,()=>{D=!1}),addEventListener(`pointerdown`,e=>{if(r||(e.target instanceof Element?e.target:null)?.closest(`a, button, input, textarea, summary, [role="dialog"]`))return;T=e.clientX,E=e.clientY;let t=I(x/S),n=L(t,x/S);if(!n)return;let i=(performance.now()-R)/1e3;j[M*3]=n[0],j[M*3+1]=n[1],j[M*3+2]=i,M=(M+1)%4},{passive:!0}),addEventListener(`resize`,w),document.addEventListener(`visibilitychange`,()=>{B=!document.hidden,B&&H()}),r&&addEventListener(`scroll`,H,{passive:!0}),w(),e.classList.add(`is-ready`)}catch{e.remove()}}