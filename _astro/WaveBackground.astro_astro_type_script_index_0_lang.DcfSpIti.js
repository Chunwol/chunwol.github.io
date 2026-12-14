var e=document.querySelector(`[data-wave]`),t=e?.getContext(`webgl`,{antialias:!1,alpha:!0,premultipliedAlpha:!0,powerPreference:`low-power`});if(e&&t){let n=Number(e.dataset.intensity??1),r=matchMedia(`(prefers-reduced-motion: reduce)`).matches,i=innerWidth<700,a=`
      precision mediump float;
      varying float v_h;
      varying float v_x;
      varying float v_far;
      uniform float u_alpha;
      vec3 tint() {
        float k = clamp(v_h * 0.14 + 0.5, 0.0, 1.0);
        vec3 deep = vec3(0.26, 0.34, 0.64);
        vec3 mid = vec3(0.31, 0.27, 0.90);
        vec3 crest = vec3(0.09, 0.56, 0.84);
        vec3 c = mix(deep, mid, smoothstep(0.15, 0.65, k));
        return mix(c, crest, smoothstep(0.65, 1.0, k));
      }`,o=`${a}
      void main() {
        float a = (1.0 - v_far * 0.78) * u_alpha;
        gl_FragColor = vec4(tint() * a, a);
      }`,s=`${a}
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        if (r > 1.0) discard;
        float a = (1.0 - r * r) * (1.0 - v_far * 0.78) * u_alpha;
        gl_FragColor = vec4(tint() * a, a);
      }`,c=(e,n)=>{let r=t.createShader(e);if(t.shaderSource(r,n),t.compileShader(r),!t.getShaderParameter(r,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(r)??`shader`);return r},l=e=>{let n=t.createProgram();if(t.attachShader(n,c(t.VERTEX_SHADER,`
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
      }`)),t.attachShader(n,c(t.FRAGMENT_SHADER,e)),t.bindAttribLocation(n,0,`a_xz`),t.linkProgram(n),!t.getProgramParameter(n,t.LINK_STATUS))throw Error(t.getProgramInfoLog(n)??`link`);return n};try{let a=l(s),c=l(o),u=i?56:110,d=i?38:70,f=new Float32Array(u*d*2);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let n=(e*u+t)*2;f[n]=-52+t/(u-1)*104,f[n+1]=10-e/(d-1)*76}let p=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,p),t.bufferData(t.ARRAY_BUFFER,f,t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.clearColor(0,0,0,0);let m=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],h=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},g=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],_=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],v=58*Math.PI/180,y=(e,t,n)=>{let r=1/Math.tan(v/2),i=1/(t-n);return[r/e,0,0,0,0,r,0,0,0,0,(n+t)*i,-1,0,0,2*n*t*i,0]},b=(e,t)=>{let n=h(m(e,t)),r=h(g([0,1,0],n)),i=g(n,r);return{m:[r[0],i[0],n[0],0,r[1],i[1],n[1],0,r[2],i[2],n[2],0,-_(r,e),-_(i,e),-_(n,e),1],x:r,y:i,z:n}},x=(e,t)=>{let n=Array(16).fill(0);for(let r=0;r<4;r++)for(let i=0;i<4;i++)for(let a=0;a<4;a++)n[r*4+i]+=e[a*4+i]*t[r*4+a];return n},S=(e,n)=>t.getUniformLocation(e,n),C=[a,c].map(e=>({p:e,vp:S(e,`u_vp`),time:S(e,`u_time`),mouse:S(e,`u_mouse`),mouseAmp:S(e,`u_mouseAmp`),energy:S(e,`u_energy`),rip:S(e,`u_rip`),size:S(e,`u_size`),alpha:S(e,`u_alpha`)})),w=0,T=0,E=1,D=()=>{E=Math.min(1.5,window.devicePixelRatio||1),w=innerWidth,T=innerHeight,e.width=Math.round(w*E),e.height=Math.round(T*E),t.viewport(0,0,e.width,e.height),G()},O=0,k=0,A=!1,j=0,M=0,N=scrollY,P=[0,0,-100,0,0,-100,0,0,-100,0,0,-100],F=0,I=[0,-20],L=0,R=()=>{let e=document.documentElement.scrollHeight-innerHeight;return e>0?Math.min(1,Math.max(0,scrollY/e)):0},z=e=>{let t=R(),n=[L*5,12+t*5,14-t*6],r=[Math.sin(t*4)*8,-6,-22],i=b(n,r);return{eye:n,view:i,vp:x(y(e,.5,220),i.m)}},B=(e,t)=>{let n=O/w*2-1,r=1-k/T*2,i=Math.tan(v/2),a=[-e.view.z[0],-e.view.z[1],-e.view.z[2]],o=h([a[0]+e.view.x[0]*n*i*t+e.view.y[0]*r*i,a[1]+e.view.x[1]*n*i*t+e.view.y[1]*r*i,a[2]+e.view.x[2]*n*i*t+e.view.y[2]*r*i]);if(o[1]>=-.01)return null;let s=-e.eye[1]/o[1];return[e.eye[0]+o[0]*s,e.eye[2]+o[2]*s]},V=performance.now(),H=0,U=!0,W=a=>{if(H=0,!U)return;let o=r?8:(a-V)/1e3;e.style.setProperty(`--wave-o`,String(Math.max(.68,1-scrollY/(innerHeight*2.6))));let s=w/T,c=z(s);if(!r){let e=scrollY-N;N=scrollY,M=Math.min(1.6,M*.94+Math.abs(e)*.004),j+=(+!!A-j)*.08;let t=A?B(c,s):null;t&&(I[0]+=(t[0]-I[0])*.25,I[1]+=(t[1]-I[1])*.25)}t.clear(t.COLOR_BUFFER_BIT);let l=(e,i,a)=>{t.useProgram(e.p),t.uniformMatrix4fv(e.vp,!1,c.vp),t.uniform1f(e.time,o),t.uniform2f(e.mouse,I[0],I[1]),t.uniform1f(e.mouseAmp,r?0:j),t.uniform1f(e.energy,r?0:M),t.uniform3fv(e.rip,P),t.uniform1f(e.size,a*E),t.uniform1f(e.alpha,i*n)};l(C[1],i?.22:.24,1);let f=i?2:3;for(let e=0;e<d;e+=f)t.drawArrays(t.LINE_STRIP,e*u,u);l(C[0],i?.5:.62,i?2.3:2.7),t.drawArrays(t.POINTS,0,u*d),r||(H=requestAnimationFrame(W))},G=()=>{!H&&U&&(H=requestAnimationFrame(W))};addEventListener(`pointermove`,e=>{O=e.clientX,k=e.clientY,A=!0,L+=(e.clientX/innerWidth*2-1-L)*.05},{passive:!0}),document.documentElement.addEventListener(`pointerleave`,()=>{A=!1}),addEventListener(`pointerdown`,e=>{if(r||(e.target instanceof Element?e.target:null)?.closest(`a, button, input, textarea, summary, [role="dialog"]`))return;O=e.clientX,k=e.clientY;let t=z(w/T),n=B(t,w/T);if(!n)return;let i=(performance.now()-V)/1e3;P[F*3]=n[0],P[F*3+1]=n[1],P[F*3+2]=i,F=(F+1)%4},{passive:!0}),addEventListener(`resize`,D),document.addEventListener(`visibilitychange`,()=>{U=!document.hidden,U&&G()}),r&&addEventListener(`scroll`,G,{passive:!0}),D(),e.classList.add(`is-ready`)}catch{e.remove()}}